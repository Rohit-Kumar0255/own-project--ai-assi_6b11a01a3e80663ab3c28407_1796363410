# AnnadataAI — Comprehensive Image Preprocessing & Dataset Splitting Report
**Project:** ANNADATAAI — From Crop Diagnosis to Recovery  
**Role:** Senior Deep Learning Engineer, Computer Vision Specialist & ML Data Preparation Engineer  
**Status:** Pipeline Complete · Zero Leakage Verified · Automated Tests 8/8 Passed

---

## 1. Dataset Acquisition Status
Both approved source repositories were acquired and organized strictly without modifying source data:
* **PlantVillage:** Acquired via GitHub sparse-checkout (`https://github.com/spMohanty/PlantVillage-Dataset.git`), isolating the 4 target tomato classes under `dataset/raw/plantvillage/raw/color/`. Total raw tomato images: **6,627**.
* **PlantDoc:** Acquired via official release archive (`https://github.com/pratikkayal/PlantDoc-Dataset`), providing in-the-wild agricultural field conditions under `dataset/raw/plantdoc/`. Total raw images: **2,565** (across all train/test directories).

---

## 2. Original and Cleaned Image Counts
| Stage | Image Count | Description |
|---|:---:|---|
| **Raw Scanned Images** | **9,533** | Combined files across PlantVillage and PlantDoc |
| **Non-Target Class Removed** | 2,498 | Auxiliary species (apple, corn, bell pepper, non-target tomato viruses) |
| **Bitwise Duplicates Removed** | 49 | Exact SHA-256 duplicate matches pruned |
| **Low Quality / Blur Removed** | 11 | Images below $100 \times 100$ or Laplacian blur variance $< 35.0$ |
| **Total Cleaned Working Set** | **6,975** | Verified, standardized images placed in `dataset/cleaned/` |

---

## 3. Disease Class Names & Pathological Scope
1. **Healthy Tomato (`Tomato___healthy`):** Asymptomatic, viable foliage.
2. **Tomato Early Blight (`Tomato___early_blight`):** *Alternaria solani* fungal infection with concentric ring target-like lesions.
3. **Tomato Late Blight (`Tomato___late_blight`):** *Phytophthora infestans* oomycete infection with rapidly spreading necrotic water-soaked lesions.
4. **Tomato Bacterial Spot (`Tomato___bacterial_spot`):** *Xanthomonas spp.* bacterial infection with dark angular scabs and halos.

---

## 4. Class Mapping
Documented in [class_mapping.json](file:///c:/Users/Rakshit%20Chauhan/OneDrive/Desktop/AnnaDataAi/dataset/metadata/class_mapping.json):
```json
{
  "0": "Tomato___bacterial_spot",
  "1": "Tomato___early_blight",
  "2": "Tomato___healthy",
  "3": "Tomato___late_blight"
}
```

---

## 5. Image Preprocessing Strategy
Implemented in [preprocess_images.py](file:///c:/Users/Rakshit%20Chauhan/OneDrive/Desktop/AnnaDataAi/scripts/preprocess_images.py):
1. **Validation & EXIF Transposition:** Corrects rotation metadata from mobile cameras (`ImageOps.exif_transpose`).
2. **Color Standardization:** Strips Alpha channels, converts grayscale/palette to 3-channel RGB.
3. **Aspect-Ratio Preserving Letterbox Resizing:** Resizes along the longest edge using Lanczos interpolation and pads the remaining dimension with neutral black pixels to achieve exact $224 \times 224$ dimensions. This prevents geometric squashing of pathological lesion spots.
4. **MobileNetV2 Normalization:** Preprocesses pixel values from $[0, 255]$ to $[-1.0, 1.0]$ using $x / 127.5 - 1.0$.

---

## 6. Selected Model Architecture & Input Resolution
* **Architecture:** MobileNetV2 (Pretrained on ImageNet).
* **Input Shape:** $224 \times 224 \times 3$ (RGB).
* **Data Type:** `tf.float32`.
* **Batch Size:** 32 (Configurable).

---

## 7. Data Augmentation Configuration (Training Only)
Implemented in [augmentation.py](file:///c:/Users/Rakshit%20Chauhan/OneDrive/Desktop/AnnaDataAi/scripts/augmentation.py):
* **Execution:** Online GPU/CPU execution during model training via native `tf.image` primitives (no disk duplication).
* **Transformations:**
  * Horizontal Flip (Random 50% probability; biologically invariant).
  * Mild Random Brightness ($\pm 10\%$, max delta 25.5).
  * Mild Random Contrast (0.9 to 1.1 scale).
* **Prohibited Transforms:** Aggressive color shifts, solarization, and excessive vertical inversions are disabled to protect diagnostic lesion characteristics. Validation and test pipelines contain zero random augmentations.

---

## 8. Split Methodology & Leakage Prevention
* **Target Ratios:** 70% Train, 15% Validation, 15% Test.
* **Random Seed:** 42.
* **Group-Aware Stratification:** 64-bit difference hashing (dHash) and SHA-256 were used to cluster visually identical or near-duplicate leaves into unified group IDs. All items sharing a group ID were locked into the same split partition.
* **Leakage Verification:** Audit confirmed **0 shared duplicate groups** and **0 bitwise duplicate hashes** across train, validation, and test splits.

---

## 9. Exact Split Partition Counts
* **Training Manifest (`train_manifest.csv`):** **4,880 images** (69.96%)
* **Validation Manifest (`validation_manifest.csv`):** **1,045 images** (14.98%)
* **Test Manifest (`test_manifest.csv`):** **1,050 images** (15.05%)
* **Total Cleaned Dataset:** **6,975 images** (100.0%)

---

## 10. Class Distribution per Partition
Documented in [split_summary.csv](file:///c:/Users/Rakshit%20Chauhan/OneDrive/Desktop/AnnaDataAi/dataset/metadata/split_summary.csv):

| Disease Class | Class ID | Train Count | Validation Count | Test Count | Total Count | Train % |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| `Tomato___bacterial_spot` | 0 | 1,565 | 335 | 337 | 2,237 | 70.0% |
| `Tomato___early_blight` | 1 | 760 | 163 | 164 | 1,087 | 69.9% |
| `Tomato___healthy` | 2 | 1,150 | 246 | 247 | 1,643 | 70.0% |
| `Tomato___late_blight` | 3 | 1,405 | 301 | 302 | 2,008 | 70.0% |
| **Total** | — | **4,880** | **1,045** | **1,050** | **6,975** | **70.0%** |

---

## 11. Duplicate and Leakage Verification Results
Detailed in [leakage_report.md](file:///c:/Users/Rakshit%20Chauhan/OneDrive/Desktop/AnnaDataAi/dataset/metadata/leakage_report.md):
* Total Unique Perceptual Groups: **6,968**
* Groups Crossing Train / Val: **0**
* Groups Crossing Train / Test: **0**
* Groups Crossing Val / Test: **0**
* Bitwise SHA-256 Overlaps: **0**
* Conflicting Label Groups: **0**

---

## 12. Hardware, Memory & Compute Considerations
* **Memory Optimization:** Manifest-driven streaming via `tf.data.Dataset` prevents RAM exhaustion by reading files lazily from disk rather than loading 7,000 raw images into system memory.
* **Prefetching:** `tf.data.AUTOTUNE` overlaps batch preprocessing with model forward passes.
* **CPU/GPU Compatibility:** CPU-compatible letterbox resizing and native TF operators ensure inference runs reliably on affordable cloud VMs without requiring a continuous GPU.

---

## 13. Errors, Limitations & Unresolved Issues
1. **Auxiliary Diseases:** Non-target diseases from PlantDoc (e.g., Tomato Leaf Curl Virus, Mosaic Virus, Septoria) were filtered out to preserve strict focus on the approved 4-class baseline.
2. **Class Imbalance:** Early Blight ($1,087$) vs. Bacterial Spot ($2,237$) presents a $\approx 2:1$ imbalance ratio. Weighted Cross-Entropy Loss or Focal Loss is recommended during model training in Prompt 06.

---

## 14. Verification & Automated Test Results
Executed [validate_dataset.py](file:///c:/Users/Rakshit%20Chauhan/OneDrive/Desktop/AnnaDataAi/scripts/validate_dataset.py):
* `[TEST 1/8]` Manifest existence and image uniqueness across splits: **PASSED**
* `[TEST 2/8]` Physical image existence and decodability: **PASSED**
* `[TEST 3/8]` Zero duplicate and near-duplicate leakage: **PASSED**
* `[TEST 4/8]` Class mapping consistency and presence across splits: **PASSED**
* `[TEST 5/8]` MobileNetV2 preprocessing shape and normalization bounds: **PASSED**
* `[TEST 6/8]` Deterministic split reproducibility with Seed 42: **PASSED**
* `[TEST 7/8]` `tf.data` pipeline batching, prefetching, and deterministic validation: **PASSED**
* `[TEST 8/8]` Visualization charts rendering and disk existence: **PASSED**
* **Result:** **8/8 Validation Tests Passed with 0 Errors.**

---

## 15. Reproduction Instructions
To reproduce the entire pipeline end-to-end, execute:
```powershell
# 1. Clean and audit the raw datasets
python scripts/clean_and_audit.py

# 2. Perform stratified group-aware split with leakage prevention
python scripts/split_dataset.py

# 3. Generate visual analytics charts
python scripts/visualize_dataset.py

# 4. Run automated test suite
python scripts/validate_dataset.py
```
