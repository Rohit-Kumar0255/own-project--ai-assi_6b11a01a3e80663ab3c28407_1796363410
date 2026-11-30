import urllib.request
import time
import sys
import zipfile
import shutil
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
RAW_DIR = BASE_DIR / "dataset" / "raw"
RAW_DIR.mkdir(parents=True, exist_ok=True)
ZIP_PATH = RAW_DIR / "PlantDoc.zip"
TARGET_DIR = RAW_DIR / "plantdoc"

def download_plantdoc():
    url = "https://github.com/pratikkayal/PlantDoc-Dataset/archive/refs/heads/master.zip"
    print(f"[INFO] Downloading PlantDoc from {url}...")
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    
    start_time = time.time()
    downloaded = 0
    with urllib.request.urlopen(req) as response, open(ZIP_PATH, 'wb') as out_file:
        chunk_size = 1024 * 1024  # 1MB
        last_print = time.time()
        while True:
            chunk = response.read(chunk_size)
            if not chunk:
                break
            out_file.write(chunk)
            downloaded += len(chunk)
            if time.time() - last_print > 3:
                elapsed = time.time() - start_time
                speed_mb = (downloaded / (1024 * 1024)) / (elapsed if elapsed > 0 else 1)
                print(f"[INFO] Downloaded {downloaded / (1024 * 1024):.1f} MB ({speed_mb:.2f} MB/s)")
                last_print = time.time()
                
    elapsed = time.time() - start_time
    print(f"[SUCCESS] Download completed: {downloaded / (1024 * 1024):.1f} MB in {elapsed:.1f}s")
    
    print("[INFO] Extracting PlantDoc archive...")
    with zipfile.ZipFile(ZIP_PATH, 'r') as zip_ref:
        zip_ref.extractall(RAW_DIR)
        
    extracted_folder = RAW_DIR / "PlantDoc-Dataset-master"
    if TARGET_DIR.exists():
        shutil.rmtree(TARGET_DIR)
    extracted_folder.rename(TARGET_DIR)
    
    if ZIP_PATH.exists():
        ZIP_PATH.unlink()
        
    print(f"[SUCCESS] PlantDoc successfully extracted to {TARGET_DIR}")

if __name__ == "__main__":
    download_plantdoc()
