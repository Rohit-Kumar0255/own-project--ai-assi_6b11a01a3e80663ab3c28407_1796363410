"""
AnnadataAI - Dataset Visualization Suite
Author: Senior Deep Learning Engineer & Computer Vision Specialist
"""

import os
import sys
from pathlib import Path
import csv
import numpy as np

# Set writable MPLCONFIGDIR to prevent permission warnings
os.environ["MPLCONFIGDIR"] = str(Path(__file__).resolve().parent.parent / "dataset" / "metadata")
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2"
os.environ["TF_ENABLE_ONEDNN_OPTS"] = "0"

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from PIL import Image

import config
from preprocess_images import resize_with_aspect_ratio_preserve
from augmentation import apply_training_augmentation
import tensorflow as tf

VIZ_DIR = config.VIZ_DIR
VIZ_DIR.mkdir(parents=True, exist_ok=True)

def plot_class_and_source_distribution():
    """Generates class_distribution.png showing class breakdown and source breakdown."""
    print("[INFO] Generating class_distribution.png...")
    class_counts = {cls: {"PlantDoc": 0, "PlantVillage": 0} for cls in config.CLASS_MAPPING}
    
    with open(config.METADATA_DIR / "train_manifest.csv", "r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for r in reader:
            class_counts[r["disease_class"]][r["source_dataset"]] += 1
            
    with open(config.METADATA_DIR / "validation_manifest.csv", "r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for r in reader:
            class_counts[r["disease_class"]][r["source_dataset"]] += 1
            
    with open(config.METADATA_DIR / "test_manifest.csv", "r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for r in reader:
            class_counts[r["disease_class"]][r["source_dataset"]] += 1

    classes = list(config.CLASS_MAPPING.keys())
    pv_counts = [class_counts[c]["PlantVillage"] for c in classes]
    pd_counts = [class_counts[c]["PlantDoc"] for c in classes]
    
    clean_labels = [c.replace("Tomato___", "").replace("_", " ").title() for c in classes]

    fig, ax = plt.subplots(figsize=(10, 6))
    x = np.arange(len(classes))
    width = 0.55

    p1 = ax.bar(x, pv_counts, width, label='PlantVillage (Lab Baseline)', color='#2E7D32')
    p2 = ax.bar(x, pd_counts, width, bottom=pv_counts, label='PlantDoc (Field Realism)', color='#F57C00')

    ax.set_title('AnnadataAI - Cleaned Dataset Class & Source Distribution', fontsize=14, fontweight='bold', pad=15)
    ax.set_ylabel('Number of Verified Images', fontsize=12)
    ax.set_xticks(x)
    ax.set_xticklabels(clean_labels, fontsize=11, rotation=15)
    ax.legend(fontsize=11)
    ax.grid(axis='y', linestyle='--', alpha=0.5)

    for idx in range(len(classes)):
        tot = pv_counts[idx] + pd_counts[idx]
        ax.text(idx, tot + 25, f"{tot}\n(PV:{pv_counts[idx]}|PD:{pd_counts[idx]})", ha='center', va='bottom', fontsize=9, fontweight='semibold')

    plt.tight_layout()
    out_file = VIZ_DIR / "class_distribution.png"
    plt.savefig(out_file, dpi=200)
    plt.close()
    print(f"[SUCCESS] Saved {out_file}")

def plot_split_distribution():
    """Generates split_distribution.png showing Train/Val/Test partitioning."""
    print("[INFO] Generating split_distribution.png...")
    split_data = {}
    with open(config.METADATA_DIR / "split_summary.csv", "r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for r in reader:
            split_data[r["disease_class"]] = {
                "train": int(r["train_count"]),
                "val": int(r["val_count"]),
                "test": int(r["test_count"])
            }
            
    classes = list(config.CLASS_MAPPING.keys())
    train_counts = [split_data[c]["train"] for c in classes]
    val_counts = [split_data[c]["val"] for c in classes]
    test_counts = [split_data[c]["test"] for c in classes]
    
    clean_labels = [c.replace("Tomato___", "").replace("_", " ").title() for c in classes]

    x = np.arange(len(classes))
    width = 0.25

    fig, ax = plt.subplots(figsize=(11, 6))
    r1 = ax.bar(x - width, train_counts, width, label='Train (70%)', color='#1565C0')
    r2 = ax.bar(x, val_counts, width, label='Validation (15%)', color='#00897B')
    r3 = ax.bar(x + width, test_counts, width, label='Test (15%)', color='#E53935')

    ax.set_title('AnnadataAI - Stratified Split Distribution per Disease Class', fontsize=14, fontweight='bold', pad=15)
    ax.set_ylabel('Image Count', fontsize=12)
    ax.set_xticks(x)
    ax.set_xticklabels(clean_labels, fontsize=11, rotation=15)
    ax.legend(fontsize=11)
    ax.grid(axis='y', linestyle='--', alpha=0.5)

    plt.tight_layout()
    out_file = VIZ_DIR / "split_distribution.png"
    plt.savefig(out_file, dpi=200)
    plt.close()
    print(f"[SUCCESS] Saved {out_file}")

def plot_sample_images():
    """Generates sample_images.png showing genuine images from each category."""
    print("[INFO] Generating sample_images.png...")
    classes = list(config.CLASS_MAPPING.keys())
    fig, axes = plt.subplots(4, 4, figsize=(12, 12))
    
    for row_idx, cls_name in enumerate(classes):
        cls_dir = config.CLEANED_DIR / cls_name
        samples = list(cls_dir.glob("*.jpg"))[:4]
        clean_name = cls_name.replace("Tomato___", "").replace("_", " ").title()
        
        for col_idx in range(4):
            ax = axes[row_idx, col_idx]
            if col_idx < len(samples):
                img_path = samples[col_idx]
                source = "PlantDoc" if img_path.name.startswith("plantdoc") else "PlantVillage"
                with Image.open(img_path) as im:
                    im_resized = resize_with_aspect_ratio_preserve(im, target_size=(224, 224))
                    ax.imshow(im_resized)
                ax.set_title(f"{clean_name}\n({source})", fontsize=9)
            ax.axis('off')
            
    plt.suptitle("AnnadataAI - Genuine Cleaned Leaf Specimens by Disease Category", fontsize=15, fontweight='bold', y=0.98)
    plt.tight_layout()
    out_file = VIZ_DIR / "sample_images.png"
    plt.savefig(out_file, dpi=200)
    plt.close()
    print(f"[SUCCESS] Saved {out_file}")

def plot_augmentation_examples():
    """Generates augmentation_examples.png showing online training transformations."""
    print("[INFO] Generating augmentation_examples.png...")
    sample_files = list(config.CLEANED_DIR.glob("*/*.jpg"))
    if not sample_files:
        return
        
    sample_path = sample_files[0]
    with Image.open(sample_path) as im:
        base_img = resize_with_aspect_ratio_preserve(im, target_size=(224, 224))
        base_arr = np.array(base_img, dtype=np.float32)

    # Generate 4 distinct augmentations
    aug_list = []
    for _ in range(4):
        tensor_in = tf.convert_to_tensor(base_arr, dtype=tf.float32)
        aug_out = apply_training_augmentation(tensor_in).numpy()
        aug_list.append(np.clip(aug_out, 0, 255).astype(np.uint8))

    fig, axes = plt.subplots(1, 5, figsize=(15, 3.5))
    axes[0].imshow(base_img)
    axes[0].set_title("Original Cleaned", fontsize=11, fontweight='bold')
    axes[0].axis('off')

    for i in range(4):
        ax = axes[i + 1]
        ax.imshow(aug_list[i])
        ax.set_title(f"Augmented #{i+1}", fontsize=11)
        ax.axis('off')

    plt.suptitle("AnnadataAI - Biologically Safe Training Augmentations (Rotation, Flips, Lighting)", fontsize=13, fontweight='bold')
    plt.tight_layout()
    out_file = VIZ_DIR / "augmentation_examples.png"
    plt.savefig(out_file, dpi=200)
    plt.close()
    print(f"[SUCCESS] Saved {out_file}")

if __name__ == "__main__":
    plot_class_and_source_distribution()
    plot_split_distribution()
    plot_sample_images()
    plot_augmentation_examples()
    print("[SUCCESS] All 4 visualization charts successfully generated.")
