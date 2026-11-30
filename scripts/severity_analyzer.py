"""
AnnadataAI - Disease Severity Assessment & Color-Space Segmentation Module
Author: Computer Vision Research Engineer
Standard: Based on Excess Green (ExG) + Lab Color-Space Necrosis Index & Horsfall-Barratt / ICAR Tiers
"""

import os
from pathlib import Path
import numpy as np
import cv2
from PIL import Image

import config

SEVERITY_OVERLAYS_DIR = config.BASE_DIR / "dataset" / "visualizations" / "severity_overlays"
SEVERITY_OVERLAYS_DIR.mkdir(parents=True, exist_ok=True)

# Standard Agronomic Severity Tiers (ICAR / Horsfall-Barratt standard)
SEVERITY_TIERS = {
    "Low": (0.0, 10.0),       # Mild / Early localized infection
    "Moderate": (10.0, 25.0), # Moderate / Lesions coalescing with chlorotic halos
    "High": (25.0, 100.0)     # Severe / Extensive necrosis and blighted foliage
}

def analyze_leaf_severity(image_path, save_overlay=True):
    """
    Quantifies the ratio of infected/necrotic tissue area to total viable leaf area.
    Methodology:
      1. Converts image to RGB and Lab color spaces.
      2. Segments leaf lamina using Excess Green Index (ExG = 2G - R - B) & Otsu thresholding.
      3. Within leaf mask, isolates diseased/necrotic tissue using Excess Red (ExR) and Lab a* shifts.
      4. Calculates affected percentage: (A_lesion / A_leaf) * 100.
      5. Classifies into Low, Moderate, High severity tiers.
      6. Computes segmentation reliability score.
    """
    img_path = Path(image_path)
    if not img_path.exists():
        raise FileNotFoundError(f"Image not found: {img_path}")

    # Read image via OpenCV in BGR then convert to RGB
    bgr = cv2.imread(str(img_path))
    if bgr is None:
        raise ValueError(f"Unreadable image: {img_path}")
        
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
    h, w, _ = rgb.shape
    total_image_pixels = h * w

    # Step 1: Segment Leaf Lamina (Foreground Plant Tissue)
    r = rgb[:, :, 0].astype(np.float32)
    g = rgb[:, :, 1].astype(np.float32)
    b = rgb[:, :, 2].astype(np.float32)

    # Excess Green Index (ExG): Highlights green living vegetative tissue
    exg = 2.0 * g - r - b
    exg_norm = cv2.normalize(exg, None, 0, 255, cv2.NORM_MINMAX).astype(np.uint8)

    # HSV Hue check: foliage green/yellow falls typically in [20, 95]
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    hue = hsv[:, :, 0]
    sat = hsv[:, :, 1]
    val = hsv[:, :, 2]

    # Combined vegetative mask: ExG Otsu + HSV plant color range
    _, exg_thresh = cv2.threshold(exg_norm, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    foliage_mask = (sat > 30) & (val > 30) & ((hue >= 18) & (hue <= 100)) & (exg_thresh > 0)
    leaf_mask = (foliage_mask * 255).astype(np.uint8)

    # Morphological cleaning (fill leaf interior holes and remove pepper noise)
    kernel_clean = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    leaf_mask = cv2.morphologyEx(leaf_mask, cv2.MORPH_CLOSE, kernel_clean, iterations=2)
    leaf_mask = cv2.morphologyEx(leaf_mask, cv2.MORPH_OPEN, kernel_clean, iterations=1)

    leaf_pixel_count = int(np.sum(leaf_mask > 0))

    # Fallback check if background is uniform/lab sheet or low foliage detected
    if leaf_pixel_count < 500:
        # Relaxed threshold if leaf wasn't captured strongly
        leaf_mask = (val > 40) & (sat > 20)
        leaf_mask = (leaf_mask * 255).astype(np.uint8)
        leaf_pixel_count = int(np.sum(leaf_mask > 0))

    if leaf_pixel_count == 0:
        return {
            "error": "No viable leaf tissue detected in image.",
            "severity_percentage": 0.0,
            "severity_category": "Undetermined",
            "reliability_score": 0.0
        }

    # Step 2: Diseased / Necrotic Lesion Segmentation
    # In Lab color space, healthy leaf has negative a* (green).
    # Necrotic, chlorotic, or fungal blight lesions shift towards positive a* (brown/red/yellow) and lower b*.
    lab = cv2.cvtColor(bgr, cv2.COLOR_BGR2LAB)
    l_channel = lab[:, :, 0]
    a_channel = lab[:, :, 1]
    b_channel = lab[:, :, 2]

    # Excess Red / Necrosis Index: ExR = 1.4R - G
    exr = 1.4 * r - g
    exr_norm = cv2.normalize(exr, None, 0, 255, cv2.NORM_MINMAX).astype(np.uint8)

    # Diseased tissue criteria within the leaf lamina:
    # 1. Elevated ExR relative to healthy green
    # 2. Shift in a* channel above healthy baseline
    # 3. Yellow/Brown chlorosis
    mean_leaf_a = np.mean(a_channel[leaf_mask > 0])
    std_leaf_a = np.std(a_channel[leaf_mask > 0])

    lesion_condition = (
        (leaf_mask > 0) & 
        ((a_channel > mean_leaf_a + 0.6 * std_leaf_a) | (exr_norm > 140) | ((hue < 22) & (sat > 40)))
    )
    lesion_mask = (lesion_condition * 255).astype(np.uint8)

    # Morphological filter on lesions
    kernel_lesion = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
    lesion_mask = cv2.morphologyEx(lesion_mask, cv2.MORPH_OPEN, kernel_lesion, iterations=1)
    lesion_pixel_count = int(np.sum(lesion_mask > 0))

    # Step 3: Compute Severity Percentage
    severity_pct = (lesion_pixel_count / leaf_pixel_count) * 100.0
    severity_pct = round(min(100.0, max(0.0, severity_pct)), 2)

    # Step 4: Classify Severity Category
    if severity_pct < SEVERITY_TIERS["Low"][1]:
        severity_category = "Low"
        tier_desc = "Mild / Early localized infection"
    elif severity_pct <= SEVERITY_TIERS["Moderate"][1]:
        severity_category = "Moderate"
        tier_desc = "Moderate / Lesions spreading across blade"
    else:
        severity_category = "High"
        tier_desc = "Severe / Extensive necrotic decay"

    # Step 5: Reliability & Contrast Score
    leaf_coverage_ratio = leaf_pixel_count / total_image_pixels
    # Reliability is highest when leaf occupies 20% to 85% of viewport with distinct boundary
    if 0.20 <= leaf_coverage_ratio <= 0.85:
        reliability = round(min(0.95, 0.75 + leaf_coverage_ratio * 0.2), 2)
    else:
        reliability = round(max(0.40, 0.65 - abs(0.50 - leaf_coverage_ratio)), 2)

    overlay_path = None
    if save_overlay:
        # Create visual overlay
        overlay = rgb.copy()
        # Red highlight over lesions: RGB (255, 30, 30)
        overlay[lesion_mask > 0] = [230, 40, 40]
        # Blend overlay with original
        blended = cv2.addWeighted(rgb, 0.65, overlay, 0.35, 0)
        
        # Draw contours around leaf boundary in green
        contours_leaf, _ = cv2.findContours(leaf_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        cv2.drawContours(blended, contours_leaf, -1, (40, 220, 40), 2)

        # Draw contours around lesions in bright yellow
        contours_lesions, _ = cv2.findContours(lesion_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        cv2.drawContours(blended, contours_lesions, -1, (255, 255, 0), 1)

        # Draw header badge
        badge_text = f"Severity: {severity_pct}% [{severity_category}]"
        cv2.putText(blended, badge_text, (15, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255, 255, 255), 2, cv2.LINE_AA)

        overlay_filename = f"severity_{img_path.stem}.png"
        overlay_path = str(SEVERITY_OVERLAYS_DIR / overlay_filename)
        cv2.imwrite(overlay_path, cv2.cvtColor(blended, cv2.COLOR_RGB2BGR))

    return {
        "image_file": img_path.name,
        "total_image_pixels": total_image_pixels,
        "leaf_lamina_pixels": leaf_pixel_count,
        "lesion_pixels": lesion_pixel_count,
        "severity_percentage": severity_pct,
        "severity_category": severity_category,
        "severity_tier_description": tier_desc,
        "reliability_score": reliability,
        "overlay_visualization_path": overlay_path
    }

if __name__ == "__main__":
    print("[INFO] Testing leaf severity analysis on a sample image...")
    sample_files = list(config.CLEANED_DIR.glob("*/*.jpg"))
    if sample_files:
        res = analyze_leaf_severity(sample_files[0])
        print("\n--- SEVERITY ASSESSMENT RESULT ---")
        for k, v in res.items():
            print(f"  {k}: {v}")
    else:
        print("[WARN] No sample images found.")
