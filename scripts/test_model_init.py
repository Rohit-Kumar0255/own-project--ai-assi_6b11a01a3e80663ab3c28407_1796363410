import os
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2"
os.environ["TF_ENABLE_ONEDNN_OPTS"] = "0"
os.environ["MPLCONFIGDIR"] = os.path.join(os.path.dirname(__file__), "..", "dataset", "metadata")

import tensorflow as tf
from tensorflow import keras

print("[INFO] Initializing MobileNetV2 with ImageNet weights...")
try:
    base_model = keras.applications.MobileNetV2(
        weights="imagenet",
        include_top=False,
        input_shape=(224, 224, 3)
    )
    print(f"[SUCCESS] MobileNetV2 initialized. Number of layers: {len(base_model.layers)}")
except Exception as e:
    print(f"[ERROR] Failed to load MobileNetV2: {e}")
