# Agricultural Dataset Evaluation & Feasibility Report
**Project:** ANNADATAAI — Crop Health Diagnostic Engine  
**Role:** Agricultural Computer Vision Dataset Engineer  
**Objective:** Critical evaluation of public agricultural image repositories for Tomato leaf disease detection.

---

## 1. Candidate Dataset Investigation & Comparative Matrix

| Evaluation Dimension | 1. PlantVillage | 2. PlantDoc | 3. New Plant Diseases (Kaggle) | 4. Plant Disease Detection (Hugging Face) | 5. Zenodo / Mendeley Crop Repositories |
|---|---|---|---|---|---|
| **Source URL** | [GitHub Repo](https://github.com/spMohanty/PlantVillage-Dataset) / [Zenodo](https://zenodo.org/record/4126132) | [GitHub Repo](https://github.com/pratikkayal/PlantDoc-Dataset) | [Kaggle Dataset](https://www.kaggle.com/datasets/vipoooool/new-plant-diseases-dataset) | [Hugging Face](https://huggingface.co/datasets/keremberke/plant-disease-detection) | [Zenodo 4126132](https://zenodo.org/record/4126132) |
| **License** | CC BY-SA 4.0 | MIT / Open Academic | CC0: Public Domain | CC BY-NC 4.0 | CC BY 4.0 |
| **Authentication Required** | None (Public Git / HTTP) | None (Public Git / HTTP) | **Yes** (Kaggle API key / Web login) | Optional (HF API) | None (Open Access) |
| **Total Images** | 54,303 images | 2,598 raw images | 87,000+ images (Augmented) | ~3,400 images | ~10,000–50,000 images |
| **Target Tomato Classes** | All 4 target classes + 6 other tomato diseases | All 4 target classes + 4 other tomato diseases | All 4 target classes + 6 other tomato diseases | Bounding boxes across crops | Varies by sub-archive |
| **Image Formats** | JPEG / PNG (256x256, RGB) | JPEG / JPG (Variable res) | JPG (256x256, RGB) | JPG (YOLO/COCO formats) | JPG / TIFF (Variable) |
| **Label Quality** | **Very High** (Lab-verified) | **Moderate** (Web-scraped + checked) | **Very High** (Inherited from PlantVillage) | **Moderate-High** (Manual bounding boxes) | **High** (Peer-reviewed) |
| **Background Nature** | Laboratory (Uniform black/gray sheet) | **In-the-wild** (Real farm fields, hands, soil) | Laboratory (Uniform black/gray sheet) | In-the-wild (Field crops) | Mixed (Lab and greenhouse) |
| **Field Photo Suitability** | **Poor** (Causes severe domain shift) | **High** (Matches farmer camera conditions) | **Poor** (Offline augmentations retain lab bias)| **Moderate-High** (Requires crop extraction) | **Moderate** |

---

## 2. In-Depth Evaluation of Primary Candidate Sources

### Candidate A: PlantVillage Dataset
* **Available Classes in Tomato:**
  * `Tomato___healthy`: 1,591 images
  * `Tomato___Early_blight`: 1,000 images
  * `Tomato___Late_blight`: 1,909 images
  * `Tomato___Bacterial_spot`: 2,127 images
  * Additional: Leaf Mold, Septoria, Spider Mites, Target Spot, Yellow Leaf Curl, Mosaic Virus.
* **Label Quality:** Gold-standard ground truth; validated by university plant pathologists (Penn State / EPFL).
* **Critical Limitations:** Detached leaves, completely flat orientation, lack of background diversity, uniform artificial illumination. Models trained solely on this dataset exhibit the "Clever Hans" effect, relying on image border artifacts rather than lesion morphology.

### Candidate B: PlantDoc Dataset
* **Available Classes in Tomato:**
  * `Tomato Early blight leaf`: ~180 to 234 instances
  * `Tomato leaf late blight`: ~101 to 182 instances
  * `Tomato leaf bacterial spot`: ~76 to 100 instances
  * `Tomato leaf (healthy)`: ~100 to 150 instances
* **Label Quality:** Scraped from open web image queries and manually filtered by IIT Delhi researchers. Some minor label confusion exists between Early Blight and Septoria.
* **Critical Limitations:** Limited volume per class (<250 instances), high variance in image resolution, requires bounding box cropping if used for whole-image single-leaf classification.
* **Key Value:** Crucial for providing real-world farm features (hands holding leaves, shadows, weed clutter, variable natural lighting).

### Candidate C: Kaggle "New Plant Diseases Dataset"
* **Critique:** Often marketed as a "new" 87,000 image dataset. In reality, it is simply the original 2015 PlantVillage dataset expanded offline using basic spatial augmentations (horizontal flips, zoom, slight rotation). It contains **zero new biological data** and does not mitigate the lab background bias.
* **Acquisition Constraint:** Requires a Kaggle account and `kaggle.json` authentication token.

---

## 3. Recommended Hybrid Dataset Architecture

To achieve both **high diagnostic feature resolution** and **real-world field robustness**, we establish the following acquisition blueprint:

```
Target Dataset Composition (~5,000 images):
├── Source 1: PlantVillage Subsets (60%) ──► Morphology & lesion pattern foundation
├── Source 2: PlantDoc In-Field Crops (20%) ──► Real farm lighting & background noise
└── Source 3: Curated Negative Class (20%) ──► Hands, soil, weeds, boots, non-tomato leaves
```

---

## 4. Dataset Directory & Metadata Architecture

The workspace directory has been initialized with the following structure:

```
AnnadataAi/
├── dataset/
│   ├── raw/                           # Untouched source archives
│   │   ├── plantvillage/             # (Pending acquisition)
│   │   └── plantdoc/                 # (Pending acquisition)
│   ├── metadata/
│   │   ├── dataset_sources.csv       # Tracks source URLs, licenses, image counts
│   │   └── class_mapping.csv         # Maps raw source labels to standardized 5 classes
│   └── reports/
│       ├── dataset_evaluation_report.md
│       └── dataset_acquisition_report.md
├── scripts/
│   └── acquire_datasets.py           # Acquisition and verification utility
```

---

## 5. Acquisition Protocols & Verification Rules

1. **Strict Licensing Adherence:** All candidate sources operate under open licenses (CC BY-SA 4.0, MIT, CC0). No proprietary or restricted sources are touched.
2. **Zero Synthetic / Fake Images:** No artificial image generation, synthetic duplicates, or fake file creation will be performed to artificially inflate dataset size.
3. **Immutability of Raw Data:** Source archives downloaded into `dataset/raw/` remain completely unedited. All filtering, cropping, and standardization will occur in a separate pipeline stage (`dataset/processed/`).
