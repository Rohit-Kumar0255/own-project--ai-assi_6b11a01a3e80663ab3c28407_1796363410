"""
AnnadataAI - Preprocessing and Model Configuration
Author: Senior Deep Learning Engineer & Computer Vision Specialist
"""

from pathlib import Path

# Paths
BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_DIR = BASE_DIR / "dataset"
RAW_DIR = DATASET_DIR / "raw"
CLEANED_DIR = DATASET_DIR / "cleaned"
PROCESSED_DIR = DATASET_DIR / "processed"
METADATA_DIR = DATASET_DIR / "metadata"
REPORTS_DIR = DATASET_DIR / "reports"
VIZ_DIR = DATASET_DIR / "visualizations"
DOCS_DIR = BASE_DIR / "docs"

# Model Input Configuration
MODEL_ARCHITECTURE = "MobileNetV2"
PRETRAINED_WEIGHTS = "imagenet"
INPUT_IMAGE_SIZE = (224, 224)
INPUT_SHAPE = (224, 224, 3)
NUM_CHANNELS = 3
BATCH_SIZE = 32
RANDOM_SEED = 42

# Normalization Method: 'mobilenet_v2' maps [0, 255] -> [-1, 1]
NORMALIZATION_METHOD = "mobilenet_v2"

# Dataset Splitting Targets
SPLIT_RATIOS = {
    "train": 0.70,
    "validation": 0.15,
    "test": 0.15
}

# Approved Canonical Classes & Mapping
CLASS_MAPPING = {
    "Tomato___bacterial_spot": 0,
    "Tomato___early_blight": 1,
    "Tomato___healthy": 2,
    "Tomato___late_blight": 3
}

ID_TO_CLASS = {v: k for k, v in CLASS_MAPPING.items()}
NUM_CLASSES = len(CLASS_MAPPING)

# Augmentation Parameters (Training Only)
AUGMENTATION_CONFIG = {
    "rotation_range": 0.08,        # ~15 degrees max
    "horizontal_flip": True,
    "vertical_flip": False,       # Leaves naturally hang or point up/down; horizontal is biologically safe
    "zoom_range": 0.10,           # Mild zoom (10%)
    "brightness_range": (-0.1, 0.1), # Mild brightness adjustment
    "contrast_range": (0.9, 1.1)    # Mild contrast adjustment
}
