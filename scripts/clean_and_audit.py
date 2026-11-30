"""
AnnadataAI - Dataset Cleaning, Quality Audit & Standardization Pipeline
Author: Computer Vision Data Engineer
"""

import os
import sys
import json
import csv
import shutil
import hashlib
from pathlib import Path
from PIL import Image, ImageStat, ImageFilter

BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_DIR = BASE_DIR / "dataset"
RAW_DIR = DATASET_DIR / "raw"
CLEANED_DIR = DATASET_DIR / "cleaned"
METADATA_DIR = DATASET_DIR / "metadata"
REPORTS_DIR = DATASET_DIR / "reports"

VALID_EXTENSIONS = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}

# Quality Thresholds
MIN_WIDTH = 100
MIN_HEIGHT = 100
MAX_ASPECT_RATIO = 3.5
MIN_LAPLACIAN_VAR = 35.0  # Blur threshold

# Canonical Target Classes
TARGET_CLASSES = {
    "Tomato___healthy",
    "Tomato___early_blight",
    "Tomato___late_blight",
    "Tomato___bacterial_spot"
}

# Label Normalization Dictionary
LABEL_MAPPING = {
    # PlantVillage
    "Tomato___healthy": "Tomato___healthy",
    "Tomato___Early_blight": "Tomato___early_blight",
    "Tomato___Late_blight": "Tomato___late_blight",
    "Tomato___Bacterial_spot": "Tomato___bacterial_spot",
    
    # PlantDoc (Train & Test folders)
    "Tomato Early blight leaf": "Tomato___early_blight",
    "Tomato leaf late blight": "Tomato___late_blight",
    "Tomato leaf bacterial spot": "Tomato___bacterial_spot",
    "Tomato leaf": "Tomato___healthy"
}

def calculate_sha256(filepath):
    h = hashlib.sha256()
    with open(filepath, "rb") as f:
        while chunk := f.read(65536):
            h.update(chunk)
    return h.hexdigest()

def calculate_dhash(img, hash_size=8):
    try:
        small = img.convert('L').resize((hash_size + 1, hash_size), Image.Resampling.LANCZOS)
        pixels = list(small.getdata())
        diff = []
        for row in range(hash_size):
            for col in range(hash_size):
                p_left = pixels[row * (hash_size + 1) + col]
                p_right = pixels[row * (hash_size + 1) + col + 1]
                diff.append(p_left > p_right)
        decimal_val = 0
        hex_string = []
        for index, val in enumerate(diff):
            if val:
                decimal_val += 2**(index % 4)
            if (index % 4) == 3:
                hex_string.append(hex(decimal_val)[2:])
                decimal_val = 0
        return "".join(hex_string)
    except Exception:
        return None

def estimate_blur(img):
    """Estimates image blur using Pillow Laplacian kernel variance."""
    try:
        gray = img.convert('L')
        # Apply 3x3 Laplacian edge filter
        lap = gray.filter(ImageFilter.Kernel((3, 3), [0, 1, 0, 1, -4, 1, 0, 1, 0], scale=1, offset=128))
        stat = ImageStat.Stat(lap)
        # Variance of the edge-filtered image
        return stat.var[0]
    except Exception:
        return 0.0

def run_cleaning_and_audit():
    print("=== Starting AnnadataAI Dataset Cleaning & Quality Audit ===")
    
    METADATA_DIR.mkdir(parents=True, exist_ok=True)
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    CLEANED_DIR.mkdir(parents=True, exist_ok=True)
    
    # Initialize cleaned class directories
    for cls in TARGET_CLASSES:
        (CLEANED_DIR / cls).mkdir(parents=True, exist_ok=True)
        
    cleaning_log = []
    manual_review_log = []
    
    seen_sha256 = {}
    seen_dhash = {}
    
    total_scanned = 0
    total_accepted = 0
    count_corrupted = 0
    count_duplicates = 0
    count_low_quality = 0
    count_non_target = 0
    
    class_counts_before = {cls: 0 for cls in TARGET_CLASSES}
    class_counts_after = {cls: 0 for cls in TARGET_CLASSES}
    source_counts = {}
    
    # Walk all files in dataset/raw/
    for root, dirs, files in os.walk(RAW_DIR):
        for f in files:
            fpath = Path(root) / f
            ext = fpath.suffix.lower()
            if ext not in VALID_EXTENSIONS:
                continue
                
            total_scanned += 1
            rel_path = fpath.relative_to(BASE_DIR)
            parent_folder = fpath.parent.name
            source = "PlantDoc" if "plantdoc" in str(fpath).lower() else "PlantVillage"
            source_counts[source] = source_counts.get(source, 0) + 1
            
            canonical_class = LABEL_MAPPING.get(parent_folder)
            
            if not canonical_class or canonical_class not in TARGET_CLASSES:
                count_non_target += 1
                cleaning_log.append({
                    "file_path": str(rel_path).replace("\\", "/"),
                    "status": "REMOVED",
                    "reason": "NON_TARGET_CLASS",
                    "details": f"Folder {parent_folder} is outside approved 4 tomato disease classes"
                })
                continue
                
            class_counts_before[canonical_class] += 1
            
            # 1. Integrity Check
            is_corrupt = False
            try:
                with Image.open(fpath) as img:
                    img.verify()
                img = Image.open(fpath)
                width, height = img.size
                blur_score = estimate_blur(img)
                dhash = calculate_dhash(img)
            except Exception as e:
                is_corrupt = True
                count_corrupted += 1
                cleaning_log.append({
                    "file_path": str(rel_path).replace("\\", "/"),
                    "status": "REMOVED",
                    "reason": "CORRUPTED_FILE",
                    "details": str(e)
                })
                continue
                
            # 2. Dimensions & Aspect Ratio Check
            if width < MIN_WIDTH or height < MIN_HEIGHT:
                count_low_quality += 1
                cleaning_log.append({
                    "file_path": str(rel_path).replace("\\", "/"),
                    "status": "REMOVED",
                    "reason": "INSUFFICIENT_RESOLUTION",
                    "details": f"{width}x{height} is below minimum {MIN_WIDTH}x{MIN_HEIGHT}"
                })
                continue
                
            aspect_ratio = max(width / height, height / width)
            if aspect_ratio > MAX_ASPECT_RATIO:
                count_low_quality += 1
                cleaning_log.append({
                    "file_path": str(rel_path).replace("\\", "/"),
                    "status": "REMOVED",
                    "reason": "EXTREME_ASPECT_RATIO",
                    "details": f"Aspect ratio {aspect_ratio:.2f} > {MAX_ASPECT_RATIO}"
                })
                continue
                
            # 3. Blur Check
            if blur_score < MIN_LAPLACIAN_VAR:
                # Flag for manual review rather than blind delete if from PlantDoc
                if source == "PlantDoc":
                    manual_review_log.append({
                        "file_path": str(rel_path).replace("\\", "/"),
                        "flag_reason": "SEVERE_BLUR",
                        "metric": f"Laplacian Var: {blur_score:.2f} (Threshold: {MIN_LAPLACIAN_VAR})",
                        "recommendation": "Review in-field blur acceptability"
                    })
                count_low_quality += 1
                cleaning_log.append({
                    "file_path": str(rel_path).replace("\\", "/"),
                    "status": "REMOVED",
                    "reason": "SEVERE_OPTICAL_BLUR",
                    "details": f"Laplacian variance {blur_score:.2f} < {MIN_LAPLACIAN_VAR}"
                })
                continue
                
            # 4. Exact Hash Duplicate Check (SHA256)
            file_sha256 = calculate_sha256(fpath)
            if file_sha256 in seen_sha256:
                count_duplicates += 1
                cleaning_log.append({
                    "file_path": str(rel_path).replace("\\", "/"),
                    "status": "REMOVED",
                    "reason": "EXACT_DUPLICATE_SHA256",
                    "details": f"Matches {seen_sha256[file_sha256]}"
                })
                continue
            seen_sha256[file_sha256] = str(rel_path).replace("\\", "/")
            
            # 5. Near-Duplicate Check (dHash)
            if dhash and dhash in seen_dhash:
                manual_review_log.append({
                    "file_path": str(rel_path).replace("\\", "/"),
                    "flag_reason": "PERCEPTUAL_NEAR_DUPLICATE",
                    "metric": f"dHash: {dhash}",
                    "recommendation": f"Near-match with {seen_dhash[dhash]}"
                })
            elif dhash:
                seen_dhash[dhash] = str(rel_path).replace("\\", "/")
                
            # Image Passed All Quality Filters -> Copy to cleaned/
            dest_name = f"{source.lower()}_{fpath.stem}_{file_sha256[:8]}{ext}"
            dest_path = CLEANED_DIR / canonical_class / dest_name
            shutil.copy2(fpath, dest_path)
            
            total_accepted += 1
            class_counts_after[canonical_class] += 1
            cleaning_log.append({
                "file_path": str(rel_path).replace("\\", "/"),
                "status": "ACCEPTED",
                "reason": "PASSED_QUALITY_CHECKS",
                "details": f"Preserved as {dest_name}"
            })
            
    # Write cleaning_log.csv
    log_csv = METADATA_DIR / "cleaning_log.csv"
    with open(log_csv, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["file_path", "status", "reason", "details"])
        writer.writeheader()
        writer.writerows(cleaning_log)
        
    # Write flagged_for_manual_review.csv
    review_csv = METADATA_DIR / "flagged_for_manual_review.csv"
    with open(review_csv, "w", newline="", encoding="utf-8") as f:
        if manual_review_log:
            writer = csv.DictWriter(f, fieldnames=["file_path", "flag_reason", "metric", "recommendation"])
            writer.writeheader()
            writer.writerows(manual_review_log)
            
    # Write Markdown Quality Report
    generate_quality_report(
        total_scanned, total_accepted, count_corrupted,
        count_duplicates, count_low_quality, count_non_target,
        class_counts_before, class_counts_after, len(manual_review_log)
    )

def generate_quality_report(total_scanned, total_accepted, corrupted, dupes, low_q, non_target, before, after, flagged):
    report_path = REPORTS_DIR / "data_quality_report.md"
    
    # Calculate Imbalance Ratio
    if after and max(after.values()) > 0 and min(after.values()) > 0:
        imbalance_ratio = max(after.values()) / min(after.values())
    else:
        imbalance_ratio = 1.0
        
    lines = [
        "# AnnadataAI - Data Cleaning & Quality Audit Report",
        "**Date:** 2026-11-19",
        "**Stage:** Data Cleaning, Quality Filtering & Standardization",
        "",
        "## 1. Executive Summary",
        f"- **Total Raw Images Scanned:** {total_scanned}",
        f"- **Total Cleaned & Verified Images Retained:** {total_accepted} ({ (total_accepted/total_scanned*100) if total_scanned else 0:.1f}%)",
        f"- **Corrupted / Unreadable Images Removed:** {corrupted}",
        f"- **Exact Bitwise Duplicates Removed (SHA256):** {dupes}",
        f"- **Low Quality Images Removed (Blur / Resolution):** {low_q}",
        f"- **Non-Target Class Images Filtered:** {non_target}",
        f"- **Images Flagged for Manual Review:** {flagged}",
        "",
        "## 2. Class Distribution (Before vs. After Cleaning)",
        "| Canonical Target Class | Count Before Cleaning | Count After Cleaning | Retained % | Quality Filter Delta |",
        "|---|:---:|:---:|:---:|:---:|",
    ]
    
    for cls in TARGET_CLASSES:
        b = before.get(cls, 0)
        a = after.get(cls, 0)
        ret_pct = (a / b * 100) if b > 0 else 0
        delta = b - a
        lines.append(f"| `{cls}` | {b} | **{a}** | {ret_pct:.1f}% | -{delta} |")
        
    lines.extend([
        "",
        f"- **Post-Cleaning Class Imbalance Ratio ($N_{{max}} / N_{{min}}$):** **{imbalance_ratio:.2f}:1**",
        "- **Imbalance Mitigation:** Weighted Cross-Entropy Loss and stratified sampling are recommended for model training.",
        "",
        "## 3. Directory Verification",
        "- `dataset/raw/`: Preserved completely unmodified in its original state.",
        "- `dataset/cleaned/`: Segregated into clean per-class folders with standardized naming (`source_stem_sha8.ext`).",
        "- `dataset/metadata/cleaning_log.csv`: Full audit trail of every accepted and removed file.",
        "- `dataset/metadata/flagged_for_manual_review.csv`: Suspicious and near-duplicate images flagged for agronomist review.",
        "",
        "## 4. Next Step & Training Gate",
        "> [!IMPORTANT]",
        "> Data cleaning and quality audit complete. As instructed, model training has **NOT** been started.",
        "> Awaiting user sign-off on the cleaned dataset inventory."
    ])
    
    with open(report_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
        
    print(f"[SUCCESS] Quality report generated at {report_path}")

if __name__ == "__main__":
    run_cleaning_and_audit()
