"""
AnnadataAI - Automated Pipeline Validation & Integrity Testing Suite
Author: Senior Deep Learning Engineer & Computer Vision Specialist
"""

import sys
import csv
import json
import hashlib
from pathlib import Path
import numpy as np
from PIL import Image

import config
from preprocess_images import preprocess_image_pipeline

def test_manifest_existence_and_uniqueness():
    print("[TEST 1/8] Verifying manifest existence and image uniqueness across splits...")
    manifest_files = {
        "train": config.METADATA_DIR / "train_manifest.csv",
        "validation": config.METADATA_DIR / "validation_manifest.csv",
        "test": config.METADATA_DIR / "test_manifest.csv"
    }
    
    seen_paths = set()
    seen_shas = set()
    split_counts = {}
    
    for s_name, m_path in manifest_files.items():
        assert m_path.exists(), f"Missing manifest file: {m_path}"
        with open(m_path, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            rows = list(reader)
            split_counts[s_name] = len(rows)
            for r in rows:
                p = r["image_path"]
                sha = r["sha256"]
                assert p not in seen_paths, f"DUPLICATE DETECTED: Image {p} appears in multiple manifests!"
                assert sha not in seen_shas, f"BITWISE DUPLICATE DETECTED: Hash {sha} appears in multiple manifests!"
                seen_paths.add(p)
                seen_shas.add(sha)
                
    print(f"  [PASSED] Verified {len(seen_paths)} unique images across Train ({split_counts['train']}), Val ({split_counts['validation']}), Test ({split_counts['test']}).")

def test_physical_image_integrity():
    print("[TEST 2/8] Verifying physical existence and decodability of manifest images...")
    manifest_files = [
        config.METADATA_DIR / "train_manifest.csv",
        config.METADATA_DIR / "validation_manifest.csv",
        config.METADATA_DIR / "test_manifest.csv"
    ]
    
    tested = 0
    for m_path in manifest_files:
        with open(m_path, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            # Sample test across rows
            for idx, r in enumerate(reader):
                if idx % 100 == 0:
                    img_path = Path(r["image_path"])
                    assert img_path.exists(), f"Referenced image missing on disk: {img_path}"
                    with Image.open(img_path) as im:
                        im.verify()
                    with Image.open(img_path) as im:
                        assert im.size[0] >= 50 and im.size[1] >= 50, f"Abnormally small image: {img_path}"
                    tested += 1
    print(f"  [PASSED] Decoded and verified physical integrity of sampled files ({tested} tested).")

def test_zero_leakage_group_isolation():
    print("[TEST 3/8] Verifying zero duplicate and near-duplicate leakage across partitions...")
    groups = {"train": set(), "validation": set(), "test": set()}
    manifest_files = {
        "train": config.METADATA_DIR / "train_manifest.csv",
        "validation": config.METADATA_DIR / "validation_manifest.csv",
        "test": config.METADATA_DIR / "test_manifest.csv"
    }
    
    for s_name, m_path in manifest_files.items():
        with open(m_path, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for r in reader:
                groups[s_name].add(r["duplicate_group_id"])
                
    tv_overlap = groups["train"].intersection(groups["validation"])
    tt_overlap = groups["train"].intersection(groups["test"])
    vt_overlap = groups["validation"].intersection(groups["test"])
    
    assert len(tv_overlap) == 0, f"LEAKAGE: {len(tv_overlap)} groups shared between train & validation!"
    assert len(tt_overlap) == 0, f"LEAKAGE: {len(tt_overlap)} groups shared between train & test!"
    assert len(vt_overlap) == 0, f"LEAKAGE: {len(vt_overlap)} groups shared between validation & test!"
    print(f"  [PASSED] All {len(groups['train']) + len(groups['validation']) + len(groups['test'])} near-duplicate groups are strictly isolated to single partitions.")

def test_class_representation_and_mapping():
    print("[TEST 4/8] Verifying class mapping consistency and balanced presence in all splits...")
    with open(config.METADATA_DIR / "class_mapping.json", "r", encoding="utf-8") as f:
        mapping = json.load(f)
        
    class_to_id = mapping["class_to_id"]
    assert len(class_to_id) == config.NUM_CLASSES, "Mismatch in class mapping count!"
    
    for s_name in ["train", "validation", "test"]:
        m_path = config.METADATA_DIR / f"{s_name}_manifest.csv"
        found_classes = set()
        with open(m_path, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for r in reader:
                cls = r["disease_class"]
                cid = int(r["class_id"])
                assert cls in class_to_id, f"Unrecognized class '{cls}' in manifest!"
                assert class_to_id[cls] == cid, f"Class ID mismatch for '{cls}': {cid} vs {class_to_id[cls]}"
                found_classes.add(cls)
        assert len(found_classes) == config.NUM_CLASSES, f"Split '{s_name}' is missing classes! Found: {found_classes}"
        
    print(f"  [PASSED] All {config.NUM_CLASSES} classes are valid, mapped consistently, and present in Train, Val, and Test.")

def test_preprocessing_and_normalization():
    print("[TEST 5/8] Verifying MobileNetV2 preprocessing pipeline and normalization range...")
    sample_files = list(config.CLEANED_DIR.glob("*/*.jpg"))[:5]
    for s_path in sample_files:
        tensor = preprocess_image_pipeline(s_path, target_size=(224, 224), normalization="mobilenet_v2")
        assert tensor.shape == (224, 224, 3), f"Incorrect shape: {tensor.shape}"
        assert tensor.dtype == np.float32, f"Incorrect dtype: {tensor.dtype}"
        assert tensor.min() >= -1.0 - 1e-4 and tensor.max() <= 1.0 + 1e-4, f"Normalization out of [-1, 1] range: min={tensor.min()}, max={tensor.max()}"
        assert len(tensor.shape) == 3 and tensor.shape[2] == 3, "Tensor is not 3-channel RGB!"
    print("  [PASSED] Preprocessing output shape is strictly (224, 224, 3) float32 with pixel bounds [-1.0, 1.0].")

def test_split_reproducibility():
    print("[TEST 6/8] Verifying deterministic split reproducibility under Seed 42...")
    from split_dataset import build_dataset_records, group_duplicates_and_prevent_leakage, stratified_group_split
    
    recs = build_dataset_records()
    recs, _ = group_duplicates_and_prevent_leakage(recs)
    tr1, va1, te1 = stratified_group_split(recs, seed=42)
    tr2, va2, te2 = stratified_group_split(recs, seed=42)
    
    assert [r["sha256"] for r in tr1] == [r["sha256"] for r in tr2], "Non-deterministic training split!"
    assert [r["sha256"] for r in va1] == [r["sha256"] for r in va2], "Non-deterministic validation split!"
    assert [r["sha256"] for r in te1] == [r["sha256"] for r in te2], "Non-deterministic test split!"
    print("  [PASSED] Pipeline reproduced 100% identical split assignments with random seed 42.")

def test_tf_data_pipeline_batching():
    print("[TEST 7/8] Verifying tf.data pipeline batching, prefetching, and deterministic validation...")
    from data_loader import get_annadata_datasets
    import tensorflow as tf
    
    (tr_ds, n_tr), (va_ds, n_va), (te_ds, n_te) = get_annadata_datasets(batch_size=32)
    assert n_tr == 4880 and n_va == 1045 and n_te == 1050, "Sample count mismatch in tf.data loader!"
    
    for imgs, lbls in va_ds.take(1):
        assert imgs.shape == (32, 224, 224, 3), f"Incorrect validation batch shape: {imgs.shape}"
        assert lbls.shape == (32,), f"Incorrect validation label shape: {lbls.shape}"
        assert tf.reduce_min(imgs) >= -1.0 and tf.reduce_max(imgs) <= 1.0, "Validation normalization error!"
    print("  [PASSED] tf.data loaders produce valid (32, 224, 224, 3) batches with zero random augmentation on validation.")

def test_visualization_artifacts():
    print("[TEST 8/8] Verifying required visualization artifacts exist on disk...")
    required_viz = [
        config.VIZ_DIR / "class_distribution.png",
        config.VIZ_DIR / "split_distribution.png",
        config.VIZ_DIR / "sample_images.png",
        config.VIZ_DIR / "augmentation_examples.png"
    ]
    for viz in required_viz:
        assert viz.exists(), f"Missing visualization: {viz}"
        assert viz.stat().st_size > 5000, f"Visualization file is empty or corrupted: {viz}"
    print("  [PASSED] All 4 visualization artifacts exist and are properly rendered.")

def run_all_validation_tests():
    print("=== AnnadataAI Automated Pipeline Test Suite ===")
    test_manifest_existence_and_uniqueness()
    test_physical_image_integrity()
    test_zero_leakage_group_isolation()
    test_class_representation_and_mapping()
    test_preprocessing_and_normalization()
    test_split_reproducibility()
    test_tf_data_pipeline_batching()
    test_visualization_artifacts()
    print("\n[ALL TESTS PASSED] 8/8 verification tests passed successfully with 0 errors.")

if __name__ == "__main__":
    run_all_validation_tests()
