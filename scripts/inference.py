"""
AnnadataAI - Standalone Production Inference & Triage Engine
Author: Senior AI/ML Engineer
"""

import os
import sys
import json
from pathlib import Path
import numpy as np

os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2"
os.environ["TF_ENABLE_ONEDNN_OPTS"] = "0"
os.environ["MPLCONFIGDIR"] = str(Path(__file__).resolve().parent.parent / "dataset" / "metadata")

import tensorflow as tf
from tensorflow import keras

import config
from preprocess_images import preprocess_image_pipeline

MODEL_PATH = config.BASE_DIR / "models" / "best_annadata_model.keras"
MODEL_CONFIG_PATH = config.BASE_DIR / "models" / "model_config.json"

class AnnadataPredictor:
    def __init__(self, model_path=MODEL_PATH, config_path=MODEL_CONFIG_PATH):
        if not Path(model_path).exists():
            raise FileNotFoundError(f"Model checkpoint not found: {model_path}")
            
        print(f"[INFO] Loading model checkpoint from {model_path}...")
        self.model = keras.models.load_model(model_path)
        
        with open(config_path, "r", encoding="utf-8") as f:
            self.model_cfg = json.load(f)
            
        self.class_mapping = self.model_cfg["class_mapping"]
        self.id_to_class = self.model_cfg["id_to_class"]
        
        # Policy Thresholds
        self.high_thresh = 0.85
        self.med_thresh = 0.60

    def predict(self, image_path):
        """
        Runs complete inference lifecycle:
        1. Preprocess with aspect-ratio preserving letterbox
        2. MobileNetV2 normalization [-1.0, 1.0]
        3. Model prediction
        4. Confidence policy classification
        """
        tensor = preprocess_image_pipeline(image_path, target_size=(224, 224), normalization="mobilenet_v2")
        batch_input = np.expand_dims(tensor, axis=0)
        
        probs = self.model.predict(batch_input, verbose=0)[0]
        pred_idx = int(np.argmax(probs))
        confidence = float(probs[pred_idx])
        pred_class = self.id_to_class[str(pred_idx)]
        
        # Triage Policy
        if confidence >= self.high_thresh:
            tier = "HIGH"
            status = "CONFIRMED"
            action = "Display diagnostic results and verified agronomic treatment protocols."
        elif confidence >= self.med_thresh:
            tier = "MEDIUM"
            status = "UNCERTAIN"
            action = "Display tentative diagnosis with caution; prompt farmer for closer in-focus photo."
        else:
            tier = "LOW"
            status = "ESCALATED"
            action = "Suppress automatic diagnosis; route directly to Module 11 (Expert Escalation)."
            
        return {
            "image_path": str(image_path),
            "predicted_class": pred_class,
            "predicted_class_id": pred_idx,
            "confidence_score": round(confidence, 4),
            "confidence_tier": tier,
            "diagnostic_status": status,
            "recommended_action": action,
            "class_probabilities": {
                self.id_to_class[str(i)]: round(float(probs[i]), 4)
                for i in range(len(probs))
            }
        }

if __name__ == "__main__":
    if len(sys.argv) > 1:
        test_img = sys.argv[1]
    else:
        # Default to first test sample
        sample_candidates = list(config.CLEANED_DIR.glob("*/*.jpg"))
        if not sample_candidates:
            print("[ERROR] No images found to test.")
            sys.exit(1)
        test_img = sample_candidates[0]
        
    predictor = AnnadataPredictor()
    result = predictor.predict(test_img)
    print("\n--- ANNADATAAI INFERENCE RESULT ---")
    print(json.dumps(result, indent=2))
