"""
AnnadataAI - Reusable Image Preprocessing Utilities
Author: Senior Deep Learning Engineer & Computer Vision Specialist
"""

import numpy as np
from PIL import Image, ImageOps
from pathlib import Path
import config

def load_and_validate_image(image_path):
    """
    Loads an image file, validates readability, applies EXIF orientation correction,
    and converts to 3-channel RGB.
    """
    path = Path(image_path)
    if not path.is_file():
        raise FileNotFoundError(f"Image file does not exist: {path}")

    try:
        with Image.open(path) as img:
            img.verify()
        
        # Re-open after verify()
        img = Image.open(path)
        
        # Correct EXIF orientation (handles phone camera rotations)
        img = ImageOps.exif_transpose(img)
        
        # Convert to 3-channel RGB (strips Alpha channels, converts Grayscale/Palette to RGB)
        if img.mode != "RGB":
            img = img.convert("RGB")
            
        return img
    except Exception as e:
        raise ValueError(f"Corrupted or invalid image file {path}: {e}")

def resize_with_aspect_ratio_preserve(img, target_size=(224, 224), fill_color=(0, 0, 0)):
    """
    Resizes an image preserving aspect ratio with letterbox padding.
    Avoids geometric distortion of leaf pathology lesions.
    Uses high-quality Lanczos interpolation.
    """
    target_w, target_h = target_size
    orig_w, orig_h = img.size
    
    # Calculate scale factor
    scale = min(target_w / orig_w, target_h / orig_h)
    new_w = max(1, int(orig_w * scale))
    new_h = max(1, int(orig_h * scale))
    
    # Resize with Lanczos interpolation
    resized_img = img.resize((new_w, new_h), Image.Resampling.LANCZOS)
    
    # Create target canvas with fill_color (black padding)
    canvas = Image.new("RGB", target_size, fill_color)
    paste_x = (target_w - new_w) // 2
    paste_y = (target_h - new_h) // 2
    canvas.paste(resized_img, (paste_x, paste_y))
    
    return canvas

def preprocess_mobilenet_v2(image_array):
    """
    MobileNetV2 expects pixel values normalized from [0, 255] to [-1.0, 1.0].
    Formula: (x / 127.5) - 1.0
    """
    arr = image_array.astype(np.float32)
    return (arr / 127.5) - 1.0

def preprocess_image_pipeline(image_path, target_size=(224, 224), normalization="mobilenet_v2"):
    """
    Complete end-to-end deterministic preprocessing for a single image:
    1. Load, validate, EXIF correct, RGB convert.
    2. Aspect-ratio preserving resize to target_size.
    3. Normalization matching model architecture.
    Returns:
        numpy.ndarray of shape (target_size[0], target_size[1], 3), float32.
    """
    img = load_and_validate_image(image_path)
    img_resized = resize_with_aspect_ratio_preserve(img, target_size=target_size)
    img_arr = np.array(img_resized, dtype=np.float32)
    
    if normalization == "mobilenet_v2":
        norm_arr = preprocess_mobilenet_v2(img_arr)
    elif normalization == "rescaling": # e.g. [0, 1] for general CNNs
        norm_arr = img_arr / 255.0
    elif normalization == "none":
        norm_arr = img_arr
    else:
        raise ValueError(f"Unknown normalization method: {normalization}")
        
    assert norm_arr.shape == (target_size[0], target_size[1], 3), f"Shape mismatch: {norm_arr.shape}"
    assert norm_arr.dtype == np.float32, f"Datatype mismatch: {norm_arr.dtype}"
    
    return norm_arr

if __name__ == "__main__":
    import sys
    print("[INFO] Testing preprocessing pipeline on a sample image...")
    sample_files = list(config.CLEANED_DIR.glob("*/*.jpg"))
    if sample_files:
        sample_path = sample_files[0]
        result = preprocess_image_pipeline(sample_path)
        print(f"[SUCCESS] Loaded {sample_path.name}")
        print(f"  Shape: {result.shape}, dtype: {result.dtype}")
        print(f"  Min value: {result.min():.4f}, Max value: {result.max():.4f}")
        assert result.min() >= -1.0 and result.max() <= 1.0, "Normalization out of [-1, 1] range!"
        print("[SUCCESS] Preprocessing pipeline validation passed.")
    else:
        print("[WARN] No cleaned sample files found to test.")
