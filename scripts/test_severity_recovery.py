"""
AnnadataAI - Automated Test Suite for Disease Severity Assessment & Recovery Tracking
Author: Computer Vision Research Engineer
"""

import sys
import json
from pathlib import Path
import numpy as np
import cv2

import config
from severity_analyzer import analyze_leaf_severity, SEVERITY_TIERS
from recovery_tracker import (
    register_initial_diagnosis,
    add_followup_observation,
    load_all_records,
    generate_visual_recovery_timeline,
    RECORDS_FILE
)

def test_leaf_severity_calculation():
    print("[TEST 1/5] Testing color-space leaf severity estimation on real samples...")
    sample_files = list(config.CLEANED_DIR.glob("*/*.jpg"))[:5]
    assert len(sample_files) > 0, "No cleaned sample images found!"
    
    for s_path in sample_files:
        res = analyze_leaf_severity(s_path, save_overlay=True)
        assert "severity_percentage" in res, "Missing severity percentage!"
        assert 0.0 <= res["severity_percentage"] <= 100.0, f"Invalid severity percentage: {res['severity_percentage']}"
        assert res["severity_category"] in ["Low", "Moderate", "High", "Undetermined"], f"Invalid tier: {res['severity_category']}"
        assert 0.0 <= res["reliability_score"] <= 1.0, f"Invalid reliability score: {res['reliability_score']}"
        assert Path(res["overlay_visualization_path"]).exists(), f"Overlay visualization missing: {res['overlay_visualization_path']}"
        
    print(f"  [PASSED] Tested {len(sample_files)} genuine leaf images. All severities and overlays verified.")

def test_severity_tier_thresholds():
    print("[TEST 2/5] Testing mathematical consistency of severity category thresholds...")
    assert SEVERITY_TIERS["Low"] == (0.0, 10.0), "Low tier threshold mismatch!"
    assert SEVERITY_TIERS["Moderate"] == (10.0, 25.0), "Moderate tier threshold mismatch!"
    assert SEVERITY_TIERS["High"] == (25.0, 100.0), "High tier threshold mismatch!"
    print("  [PASSED] ICAR / Horsfall-Barratt severity tiers verified.")

def test_initial_diagnosis_persistence():
    print("[TEST 3/5] Testing initial diagnosis registration and persistence...")
    samples = list(config.CLEANED_DIR.glob("*/*.jpg"))
    test_img = samples[0]
    
    case = register_initial_diagnosis(
        farmer_id="TEST_FARMER_001",
        crop_name="Tomato",
        image_path=test_img,
        disease_name="Tomato Late Blight",
        treatment_followed="Copper Oxychloride 50 WP @ 2.5g/L"
    )
    
    records = load_all_records()
    assert case["case_id"] in records, "Case ID was not saved in JSON storage!"
    saved = records[case["case_id"]]
    assert saved["farmer_id"] == "TEST_FARMER_001", "Farmer ID mismatch!"
    assert saved["crop_name"] == "Tomato", "Crop name mismatch!"
    assert saved["initial_severity_percentage"] >= 0.0, "Invalid initial severity!"
    print(f"  [PASSED] Successfully persisted case {case['case_id']} to {RECORDS_FILE.name}.")
    return case["case_id"]

def test_followup_and_delta_calculation(case_id):
    print("[TEST 4/5] Testing follow-up observation and severity delta tracking...")
    samples = list(config.CLEANED_DIR.glob("*/*.jpg"))
    followup_img = samples[1] if len(samples) > 1 else samples[0]
    
    followup = add_followup_observation(
        case_id=case_id,
        follow_up_image_path=followup_img,
        days_elapsed=7,
        farmer_notes="Sprayed fungicide on day 1. Checked for leaf curling."
    )
    
    records = load_all_records()
    case = records[case_id]
    assert len(case["follow_ups"]) >= 1, "Follow-up was not appended!"
    
    init_sev = case["initial_severity_percentage"]
    curr_sev = followup["severity_percentage"]
    expected_delta = round(curr_sev - init_sev, 2)
    assert followup["severity_delta_percentage"] == expected_delta, "Severity delta computation mismatch!"
    assert "agronomic_caveat" in followup, "Missing agronomic caveat disclaimer!"
    print(f"  [PASSED] Verified follow-up observation with delta: {expected_delta:+0.2f}%.")

def test_visual_timeline_generation(case_id):
    print("[TEST 5/5] Testing multi-panel visual timeline rendering...")
    chart_path = generate_visual_recovery_timeline(case_id)
    assert chart_path is not None, "Timeline generation returned None!"
    assert Path(chart_path).exists(), f"Timeline chart file does not exist on disk: {chart_path}"
    assert Path(chart_path).stat().st_size > 10000, "Timeline chart file is empty or corrupted!"
    print(f"  [PASSED] Rendered visual comparison timeline ({Path(chart_path).name}).")

def run_all_severity_recovery_tests():
    print("=== AnnadataAI Disease Severity & Recovery Test Suite ===")
    test_leaf_severity_calculation()
    test_severity_tier_thresholds()
    cid = test_initial_diagnosis_persistence()
    test_followup_and_delta_calculation(cid)
    test_visual_timeline_generation(cid)
    print("\n[ALL TESTS PASSED] 5/5 Severity Assessment & Recovery Tests Passed.")

if __name__ == "__main__":
    run_all_severity_recovery_tests()
