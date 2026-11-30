"""
AnnadataAI - Training Data Augmentation Pipeline
Author: Senior Deep Learning Engineer & Computer Vision Specialist
"""

import tensorflow as tf
import config

def apply_training_augmentation(image):
    """
    Applies biologically safe image augmentations using fast native tf.image ops.
    Applied ONLY to training data.
    Preserves lesion structure, margins, and diagnostic discoloration patterns.
    Input: image tensor in [0.0, 255.0]
    Output: augmented image tensor in [0.0, 255.0]
    """
    # 1. Random Horizontal Flip (Seed 42)
    image = tf.image.random_flip_left_right(image, seed=config.RANDOM_SEED)
    
    # 2. Mild Random Brightness adjustment (+-10%)
    image = tf.image.random_brightness(image, max_delta=25.5, seed=config.RANDOM_SEED)
    
    # 3. Mild Random Contrast adjustment (0.9 to 1.1)
    image = tf.image.random_contrast(image, lower=0.9, upper=1.1, seed=config.RANDOM_SEED)
    
    # Clip back to valid [0, 255] range
    image = tf.clip_by_value(image, 0.0, 255.0)
    
    return image

if __name__ == "__main__":
    print("[INFO] Testing native augmentation pipeline...")
    dummy = tf.ones((224, 224, 3), dtype=tf.float32) * 128.0
    aug = apply_training_augmentation(dummy)
    print(f"[SUCCESS] Native augmentation working. Output shape: {aug.shape}, range: [{tf.reduce_min(aug):.1f}, {tf.reduce_max(aug):.1f}]")
