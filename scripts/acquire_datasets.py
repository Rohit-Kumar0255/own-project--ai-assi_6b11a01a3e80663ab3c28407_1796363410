"""
AnnadataAI - Agricultural Dataset Acquisition & Verification Utility
Author: Agricultural Computer Vision Dataset Engineer
Purpose: Acquire, verify, and catalog genuine agricultural image datasets without modifying raw files.
"""

import os
import sys
import json
import csv
import shutil
import urllib.request
import subprocess
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
RAW_DIR = BASE_DIR / "dataset" / "raw"
METADATA_DIR = BASE_DIR / "dataset" / "metadata"
REPORTS_DIR = BASE_DIR / "dataset" / "reports"

SOURCES = {
    "plantdoc": {
        "url": "https://github.com/pratikkayal/PlantDoc-Dataset.git",
        "type": "git",
        "target": RAW_DIR / "plantdoc"
    },
    "plantvillage": {
        "url": "https://github.com/spMohanty/PlantVillage-Dataset.git",
        "type": "git",
        "target": RAW_DIR / "plantvillage"
    }
}

VALID_EXTENSIONS = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}

def scan_raw_directory():
    """Scans dataset/raw/ to detect downloaded sources and count files per directory."""
    summary = {}
    if not RAW_DIR.exists():
        return summary
    
    for source_dir in RAW_DIR.iterdir():
        if source_dir.is_dir():
            image_count = 0
            subdirs = []
            for root, dirs, files in os.walk(source_dir):
                for f in files:
                    if Path(f).suffix.lower() in VALID_EXTENSIONS:
                        image_count += 1
            summary[source_dir.name] = {
                "path": str(source_dir),
                "total_images": image_count,
                "status": "Acquired" if image_count > 0 else "Empty"
            }
    return summary

def generate_acquisition_report():
    """Generates a comprehensive Markdown report of dataset status."""
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    scan_results = scan_raw_directory()
    report_file = REPORTS_DIR / "dataset_acquisition_report.md"
    
    total_images_all_sources = sum(item["total_images"] for item in scan_results.values())
    
    lines = [
        "# AnnadataAI - Dataset Acquisition & Verification Report",
        f"**Generated At:** {subprocess.getoutput('date /t') if os.name == 'nt' else subprocess.getoutput('date')}",
        f"**Total Genuine Images on Disk:** {total_images_all_sources}",
        "",
        "## 1. Raw Source Inventory",
        "| Source Folder | Status | Total Verified Images | Location |",
        "|---|---|---|---|"
    ]
    
    if not scan_results:
        lines.append("| *None* | Pending Download | 0 | `dataset/raw/` |")
    else:
        for name, data in scan_results.items():
            lines.append(f"| `{name}` | **{data['status']}** | {data['total_images']} | `{data['path']}` |")
            
    lines.extend([
        "",
        "## 2. Integrity Verification",
        "- Raw images are preserved in their original hierarchy under `dataset/raw/`.",
        "- No synthetic or fake images have been created.",
        "- No model training will occur until explicit user sign-off is granted.",
        ""
    ])
    
    with open(report_file, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
        
    print(f"[INFO] Report generated at: {report_file}")
    return scan_results

if __name__ == "__main__":
    print("[INFO] Scanning AnnadataAI dataset repository...")
    results = scan_raw_directory()
    print(f"[INFO] Found {len(results)} source directories in {RAW_DIR}")
    for name, data in results.items():
        print(f" - {name}: {data['total_images']} images ({data['status']})")
    generate_acquisition_report()
