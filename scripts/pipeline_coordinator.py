"""
AnnadataAI - Pipeline Coordinator
Orchestrates archive extraction, integrity verification, and dataset cleaning.
"""

import os
import sys
import zipfile
import shutil
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
RAW_DIR = BASE_DIR / "dataset" / "raw"
PLANTDOC_ZIP = RAW_DIR / "PlantDoc.zip"
PLANTDOC_TARGET = RAW_DIR / "plantdoc"

def extract_plantdoc():
    if not PLANTDOC_ZIP.exists():
        print(f"[ERROR] {PLANTDOC_ZIP} not found.")
        return False
        
    print(f"[INFO] Unzipping {PLANTDOC_ZIP}...")
    with zipfile.ZipFile(PLANTDOC_ZIP, 'r') as z:
        z.extractall(RAW_DIR)
        
    extracted_name = RAW_DIR / "PlantDoc-Dataset-master"
    if extracted_name.exists():
        if PLANTDOC_TARGET.exists():
            shutil.rmtree(PLANTDOC_TARGET)
        extracted_name.rename(PLANTDOC_TARGET)
        print(f"[SUCCESS] PlantDoc successfully placed at {PLANTDOC_TARGET}")
        return True
    return False

if __name__ == "__main__":
    if extract_plantdoc():
        print("[INFO] PlantDoc extraction complete. Ready for cleaning and quality audit.")
    else:
        print("[ERROR] Extraction failed or zip incomplete.")
