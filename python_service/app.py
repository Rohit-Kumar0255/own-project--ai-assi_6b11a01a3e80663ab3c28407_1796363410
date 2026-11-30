"""
AnnadataAI - Python AI Inference Microservice
Author: Senior AI/ML Engineer
Framework: FastAPI + Uvicorn
"""

import os
import sys
import tempfile
from pathlib import Path

# Set environment configs before importing heavy scientific libraries
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2"
os.environ["TF_ENABLE_ONEDNN_OPTS"] = "0"
os.environ["MPLCONFIGDIR"] = tempfile.gettempdir()

import base64
from typing import Optional

BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.append(str(BASE_DIR / "scripts"))

from fastapi import FastAPI, HTTPException, Request
from pydantic import BaseModel
import uvicorn

from inference import AnnadataPredictor
from severity_analyzer import analyze_leaf_severity

app = FastAPI(
    title="AnnadataAI Python Inference API",
    description="Internal server-to-server inference endpoint for crop disease diagnosis and severity assessment",
    version="1.0.0"
)

# Instantiate predictor once on startup
print("[PYTHON SERVICE] Initializing AnnadataPredictor and loading MobileNetV2...")
predictor = AnnadataPredictor()
print("[PYTHON SERVICE] AnnadataPredictor loaded successfully.")

class PredictionRequest(BaseModel):
    image_path: Optional[str] = None
    image_base64: Optional[str] = None

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "AnnadataAI_Inference_Service",
        "model_architecture": "MobileNetV2",
        "num_classes": 4
    }

@app.post("/predict")
async def predict_disease_and_severity(req: Optional[PredictionRequest] = None, request: Request = None):
    """
    Receives an image via server file path, base64 payload, or raw binary body.
    Executes MobileNetV2 disease classification and color-space severity segmentation.
    Returns complete diagnostic payload.
    """
    temp_file_created = False
    target_path = None
    
    try:
        # Check JSON body with image_path or image_base64
        if req and req.image_path and os.path.exists(req.image_path):
            target_path = req.image_path
        elif req and req.image_base64:
            image_data = base64.b64decode(req.image_base64)
            with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as tmp:
                tmp.write(image_data)
                target_path = tmp.name
                temp_file_created = True
        elif request:
            # Check raw body bytes
            raw_bytes = await request.body()
            if raw_bytes and len(raw_bytes) > 0:
                with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as tmp:
                    tmp.write(raw_bytes)
                    target_path = tmp.name
                    temp_file_created = True

        if not target_path or not os.path.exists(target_path):
            raise HTTPException(
                status_code=400,
                detail="A valid 'image_path' existing on server, 'image_base64' string, or raw image bytes must be provided."
            )

        # 1. Run Classification & Confidence Gating
        diag_res = predictor.predict(target_path)
        
        # 2. Run Disease Severity Assessment
        sev_res = analyze_leaf_severity(target_path, save_overlay=True)

        return {
            "success": True,
            "crop_name": "Tomato",
            "disease_prediction": diag_res["predicted_class"],
            "disease_class_id": diag_res["predicted_class_id"],
            "confidence_score": diag_res["confidence_score"],
            "confidence_tier": diag_res["confidence_tier"],
            "diagnostic_status": diag_res["diagnostic_status"],
            "recommended_action": diag_res["recommended_action"],
            "class_probabilities": diag_res["class_probabilities"],
            "severity_assessment": {
                "severity_percentage": sev_res["severity_percentage"],
                "severityCategory": sev_res["severity_category"],
                "severity_category": sev_res["severity_category"],
                "severity_tier_description": sev_res["severity_tier_description"],
                "reliability_score": sev_res["reliability_score"],
                "overlay_visualization_path": sev_res["overlay_visualization_path"]
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if temp_file_created and target_path and os.path.exists(target_path):
            os.remove(target_path)

if __name__ == "__main__":
    port = int(os.environ.get("PYTHON_SERVICE_PORT", 5001))
    print(f"[PYTHON SERVICE] Starting Uvicorn on 127.0.0.1:{port}...", flush=True)
    uvicorn.run(app, host="127.0.0.1", port=port, log_level="info")
