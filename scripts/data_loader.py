"""
AnnadataAI - Optimized TensorFlow tf.data Pipeline & Dataset Loaders
Author: Senior Deep Learning Engineer & Computer Vision Specialist
"""

import os
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2"
os.environ["TF_ENABLE_ONEDNN_OPTS"] = "0"

import tensorflow as tf
import pandas as pd
from pathlib import Path

import config
from augmentation import apply_training_augmentation

def load_manifest(manifest_path):
    """Loads a split manifest CSV and returns lists of filepaths and integer labels."""
    df = pd.read_csv(manifest_path)
    file_paths = df["image_path"].tolist()
    class_ids = df["class_id"].astype(int).tolist()
    return file_paths, class_ids

def parse_and_preprocess_image(file_path, label, is_training=False, target_size=(224, 224)):
    """
    Safely reads, decodes, resizes with aspect-ratio preserving padding,
    optionally augments (training only), and applies MobileNetV2 normalization.
    """
    img_bytes = tf.io.read_file(file_path)
    img = tf.io.decode_image(img_bytes, channels=3, expand_animations=False, dtype=tf.float32)
    
    # Aspect-ratio preserving letterbox resize to target_size
    img = tf.image.resize_with_pad(img, target_size[0], target_size[1], method=tf.image.ResizeMethod.BILINEAR)
    
    # Scale from [0.0, 1.0] to [0.0, 255.0]
    img = img * 255.0
    
    # Apply online augmentation only to training data
    if is_training:
        img = apply_training_augmentation(img)
        
    # MobileNetV2 normalization: maps [0.0, 255.0] -> [-1.0, 1.0]
    img = (img / 127.5) - 1.0
    
    return img, label

def create_tf_dataset(manifest_path, is_training=False, batch_size=config.BATCH_SIZE, shuffle_buffer=1000):
    """
    Builds an optimized, production-grade tf.data.Dataset:
    - Native TF graph execution via AUTOTUNE
    - Training-only online augmentation & shuffling
    - Deterministic evaluation for validation/testing
    - Batching and Prefetching
    """
    file_paths, labels = load_manifest(manifest_path)
    num_samples = len(file_paths)
    
    ds = tf.data.Dataset.from_tensor_slices((file_paths, labels))
    
    if is_training:
        ds = ds.shuffle(buffer_size=min(num_samples, shuffle_buffer), seed=config.RANDOM_SEED, reshuffle_each_iteration=True)
        
    # Map decoding and preprocessing
    ds = ds.map(
        lambda fp, lbl: parse_and_preprocess_image(fp, lbl, is_training=is_training, target_size=config.INPUT_IMAGE_SIZE),
        num_parallel_calls=tf.data.AUTOTUNE
    )
    
    ds = ds.batch(batch_size, drop_remainder=False)
    ds = ds.prefetch(buffer_size=tf.data.AUTOTUNE)
    
    return ds, num_samples

def get_annadata_datasets(batch_size=config.BATCH_SIZE):
    """Convenience accessor for train, validation, and test tf.data loaders."""
    train_manifest = config.METADATA_DIR / "train_manifest.csv"
    val_manifest = config.METADATA_DIR / "validation_manifest.csv"
    test_manifest = config.METADATA_DIR / "test_manifest.csv"
    
    train_ds, n_train = create_tf_dataset(train_manifest, is_training=True, batch_size=batch_size)
    val_ds, n_val = create_tf_dataset(val_manifest, is_training=False, batch_size=batch_size)
    test_ds, n_test = create_tf_dataset(test_manifest, is_training=False, batch_size=batch_size)
    
    return (train_ds, n_train), (val_ds, n_val), (test_ds, n_test)

if __name__ == "__main__":
    print("[INFO] Verifying tf.data loader on Train and Validation manifests...")
    (tr_ds, n_tr), (va_ds, n_va), (te_ds, n_te) = get_annadata_datasets(batch_size=16)
    print(f"[INFO] Manifest counts -> Train: {n_tr}, Val: {n_va}, Test: {n_te}")
    
    # Test batch fetch
    for batch_images, batch_labels in tr_ds.take(1):
        print(f"[SUCCESS] Train Batch - Images shape: {batch_images.shape}, Labels shape: {batch_labels.shape}")
        print(f"  Pixel range: [{tf.reduce_min(batch_images):.3f}, {tf.reduce_max(batch_images):.3f}]")
        assert batch_images.shape == (16, 224, 224, 3), f"Unexpected shape {batch_images.shape}"
        assert batch_images.dtype == tf.float32, f"Unexpected dtype {batch_images.dtype}"
        print("[SUCCESS] Data pipeline verification completed successfully.")
