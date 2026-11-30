"""
AnnadataAI - Longitudinal Crop Recovery Tracking & Historical Records Module
Author: Computer Vision Research Engineer & Agricultural Systems Architect
"""

import os
import sys
import json
import uuid
import datetime
from pathlib import Path
import numpy as np

os.environ["MPLCONFIGDIR"] = str(Path(__file__).resolve().parent.parent / "dataset" / "metadata")
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from PIL import Image

import config
from severity_analyzer import analyze_leaf_severity

RECORDS_FILE = config.BASE_DIR / "records" / "recovery_history.json"
TIMELINES_DIR = config.BASE_DIR / "dataset" / "visualizations" / "recovery_timelines"
TIMELINES_DIR.mkdir(parents=True, exist_ok=True)

AGRONOMIC_DISCLAIMER = (
    "Notice: Visual leaf lesion comparison reflects surface symptom progression. "
    "Variations in ambient sunlight, camera exposure, tilt angle, and the choice of sampled leaf "
    "can affect area estimation. Visual improvement does not guarantee systemic eradication of internal mycelia or bacteria."
)

def load_all_records():
    """Loads all historical case records from JSON store."""
    if not RECORDS_FILE.exists():
        return {}
    with open(RECORDS_FILE, "r", encoding="utf-8") as f:
        try:
            return json.load(f)
        except Exception:
            return {}

def save_all_records(records):
    """Persists historical case records to JSON store."""
    with open(RECORDS_FILE, "w", encoding="utf-8") as f:
        json.dump(records, f, indent=2)

def register_initial_diagnosis(farmer_id, crop_name, image_path, disease_name, treatment_followed):
    """
    Creates an initial diagnostic baseline (Day 0) for a farmer's crop.
    Computes validated leaf severity using color-space segmentation.
    """
    records = load_all_records()
    case_id = f"CASE-{uuid.uuid4().hex[:8].upper()}"
    timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    print(f"[INFO] Registering initial diagnosis for Farmer {farmer_id} (Case: {case_id})...")
    severity_res = analyze_leaf_severity(image_path, save_overlay=True)
    
    case_entry = {
        "case_id": case_id,
        "farmer_id": farmer_id,
        "crop_name": crop_name,
        "initial_disease_prediction": disease_name,
        "diagnosis_date": timestamp,
        "treatment_protocol_followed": treatment_followed,
        "initial_image_path": str(Path(image_path).resolve()).replace("\\", "/"),
        "initial_severity_percentage": severity_res["severity_percentage"],
        "initial_severity_category": severity_res["severity_category"],
        "initial_reliability_score": severity_res["reliability_score"],
        "initial_overlay_path": severity_res["overlay_visualization_path"],
        "follow_ups": []
    }
    
    records[case_id] = case_entry
    save_all_records(records)
    print(f"[SUCCESS] Registered Case {case_id}: Severity = {severity_res['severity_percentage']}% [{severity_res['severity_category']}]")
    return case_entry

def add_followup_observation(case_id, follow_up_image_path, days_elapsed, farmer_notes=""):
    """
    Records a longitudinal follow-up observation (e.g. Day 3, Day 7, Day 14).
    Calculates change in affected leaf area relative to Day 0.
    """
    records = load_all_records()
    if case_id not in records:
        raise KeyError(f"Case {case_id} not found in historical records.")
        
    case = records[case_id]
    timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    print(f"[INFO] Processing follow-up image for Case {case_id} (Day {days_elapsed})...")
    severity_res = analyze_leaf_severity(follow_up_image_path, save_overlay=True)
    
    curr_sev = severity_res["severity_percentage"]
    init_sev = case["initial_severity_percentage"]
    delta_sev = round(curr_sev - init_sev, 2)
    
    # Agronomic status interpretation
    if delta_sev <= -4.0:
        obs_status = "Apparent Lesion Reduction (Foliar Symptom Regression)"
    elif -4.0 < delta_sev < 4.0:
        obs_status = "Symptom Area Stable / Stagnant"
    else:
        obs_status = "Lesion Area Progression (Condition Deteriorating)"
        
    followup_entry = {
        "checkpoint_id": len(case["follow_ups"]) + 1,
        "observation_date": timestamp,
        "days_since_initial": days_elapsed,
        "image_path": str(Path(follow_up_image_path).resolve()).replace("\\", "/"),
        "severity_percentage": curr_sev,
        "severity_category": severity_res["severity_category"],
        "severity_delta_percentage": delta_sev,
        "observation_status": obs_status,
        "reliability_score": severity_res["reliability_score"],
        "overlay_visualization_path": severity_res["overlay_visualization_path"],
        "farmer_notes": farmer_notes,
        "agronomic_caveat": AGRONOMIC_DISCLAIMER
    }
    
    case["follow_ups"].append(followup_entry)
    records[case_id] = case
    save_all_records(records)
    
    print(f"[SUCCESS] Logged Follow-up #{followup_entry['checkpoint_id']}: Severity = {curr_sev}% (Delta: {delta_sev:+0.2f}%) -> {obs_status}")
    return followup_entry

def generate_visual_recovery_timeline(case_id):
    """
    Generates a multi-panel visual comparison chart showing:
    - Day 0 Baseline Leaf + Lesion Segmentation Mask
    - Follow-up Leaf + Lesion Segmentation Mask
    - Longitudinal Severity Trend Curve across days
    """
    records = load_all_records()
    if case_id not in records:
        raise KeyError(f"Case {case_id} not found.")
        
    case = records[case_id]
    if not case["follow_ups"]:
        print(f"[WARN] Case {case_id} has no follow-ups to plot timeline.")
        return None
        
    print(f"[INFO] Generating visual recovery timeline for Case {case_id}...")
    
    # Read initial overlay
    init_overlay_path = case["initial_overlay_path"]
    latest_followup = case["follow_ups"][-1]
    followup_overlay_path = latest_followup["overlay_visualization_path"]
    
    init_img = Image.open(init_overlay_path)
    followup_img = Image.open(followup_overlay_path)
    
    fig = plt.figure(figsize=(15, 6))
    gs = fig.add_gridspec(1, 3, width_ratios=[1, 1, 1.2])
    
    # Panel 1: Day 0
    ax1 = fig.add_subplot(gs[0])
    ax1.imshow(init_img)
    ax1.set_title(f"Baseline (Day 0)\n{case['initial_disease_prediction']}\nSeverity: {case['initial_severity_percentage']}% [{case['initial_severity_category']}]", fontsize=11, fontweight="bold")
    ax1.axis('off')
    
    # Panel 2: Latest Follow-up
    ax2 = fig.add_subplot(gs[1])
    ax2.imshow(followup_img)
    ax2.set_title(f"Follow-up (Day {latest_followup['days_since_initial']})\nSeverity: {latest_followup['severity_percentage']}% [{latest_followup['severity_category']}]\nChange: {latest_followup['severity_delta_percentage']:+0.2f}%", fontsize=11, fontweight="bold")
    ax2.axis('off')
    
    # Panel 3: Severity Progression Curve
    ax3 = fig.add_subplot(gs[2])
    days = [0] + [f["days_since_initial"] for f in case["follow_ups"]]
    severities = [case["initial_severity_percentage"]] + [f["severity_percentage"] for f in case["follow_ups"]]
    
    ax3.plot(days, severities, marker='o', lw=2.5, color='#1565C0', label='Estimated Lesion %')
    ax3.axhspan(0, 10, color='green', alpha=0.15, label='Low Severity Tier (<10%)')
    ax3.axhspan(10, 25, color='orange', alpha=0.15, label='Moderate Severity (10-25%)')
    ax3.axhspan(25, max(40, max(severities) + 10), color='red', alpha=0.15, label='High Severity (>25%)')
    
    for d, s in zip(days, severities):
        ax3.text(d, s + 1.2, f"{s}%", ha='center', fontsize=10, fontweight='bold')
        
    ax3.set_xlabel("Days Since Initial Diagnosis", fontsize=11)
    ax3.set_ylabel("Infected Leaf Lamina Area (%)", fontsize=11)
    ax3.set_title(f"Crop Recovery Trajectory ({case['crop_name']})\nTreatment: {case['treatment_protocol_followed'][:35]}...", fontsize=12, fontweight="bold")
    ax3.set_ylim(0, max(45, max(severities) + 15))
    ax3.grid(True, linestyle="--", alpha=0.6)
    ax3.legend(fontsize=9, loc='upper right')
    
    plt.figtext(0.5, 0.02, AGRONOMIC_DISCLAIMER, ha='center', fontsize=8, style='italic', color='#555555', wrap=True)
    plt.tight_layout(rect=[0, 0.06, 1, 0.95])
    
    out_timeline = TIMELINES_DIR / f"timeline_{case_id}.png"
    plt.savefig(out_timeline, dpi=200)
    plt.close()
    print(f"[SUCCESS] Saved recovery timeline chart to {out_timeline}")
    return str(out_timeline)

if __name__ == "__main__":
    print("[INFO] Simulating farmer crop recovery workflow...")
    # Find sample images
    samples = list(config.CLEANED_DIR.glob("*/*.jpg"))
    if len(samples) >= 2:
        img_baseline = samples[0]
        img_day7 = samples[1]
        
        # 1. Register diagnosis
        case = register_initial_diagnosis(
            farmer_id="FARMER_UP_8841",
            crop_name="Tomato",
            image_path=img_baseline,
            disease_name="Tomato Early Blight",
            treatment_followed="Neem oil extract (Azadirachtin 0.15% EC @ 3ml/L) + Trichoderma viride"
        )
        
        # 2. Add Day 7 Follow-up
        followup = add_followup_observation(
            case_id=case["case_id"],
            follow_up_image_path=img_day7,
            days_elapsed=7,
            farmer_notes="Sprayed neem oil twice at 4-day intervals. Less yellowing visible on upper leaves."
        )
        
        # 3. Generate Timeline Visualization
        chart_path = generate_visual_recovery_timeline(case["case_id"])
        print(f"[COMPLETE] Simulated complete recovery lifecycle. Chart: {chart_path}")
