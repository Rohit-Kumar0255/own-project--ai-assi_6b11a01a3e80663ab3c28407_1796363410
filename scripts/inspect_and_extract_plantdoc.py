import zipfile
import os
import shutil
import re
from pathlib import Path

ZIP_PATH = Path("dataset/raw/PlantDoc.zip").resolve()
TARGET_DIR = Path("dataset/raw/plantdoc").resolve()

def sanitize_filename(name):
    # Replace illegal Windows characters: ? : * " < > |
    return re.sub(r'[?:*"<>|]', '_', name)

def extract_with_sanitization(zip_path, target_dir):
    target_dir.mkdir(parents=True, exist_ok=True)
    abs_target = str(target_dir.resolve())
    if os.name == 'nt' and not abs_target.startswith('\\\\?\\'):
        abs_target = '\\\\?\\' + abs_target

    print(f"[INFO] Extracting from {zip_path} to {target_dir} with sanitization...")
    with zipfile.ZipFile(zip_path, 'r') as z:
        for member in z.infolist():
            if member.is_dir() or member.filename.endswith('/'):
                continue
                
            parts = member.filename.split('/')
            if len(parts) > 1 and parts[0] == "PlantDoc-Dataset-master":
                rel_parts = parts[1:]
            else:
                rel_parts = parts
                
            # Sanitize each path component
            sanitized_parts = [sanitize_filename(p) for p in rel_parts]
            dest_file = os.path.join(abs_target, *sanitized_parts)
            os.makedirs(os.path.dirname(dest_file), exist_ok=True)
            
            with z.open(member) as source, open(dest_file, "wb") as target:
                shutil.copyfileobj(source, target)
                
    print(f"[SUCCESS] All files extracted to {target_dir}")

if __name__ == "__main__":
    extract_with_sanitization(ZIP_PATH, TARGET_DIR)
