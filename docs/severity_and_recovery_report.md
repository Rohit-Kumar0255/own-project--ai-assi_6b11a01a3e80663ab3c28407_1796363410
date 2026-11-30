# AnnadataAI — Disease Severity & Longitudinal Recovery Module Report
**Project:** ANNADATAAI — From Crop Diagnosis to Recovery  
**Role:** Computer Vision Research Engineer  
**Status:** Severity Segmentation & Recovery Tracking Implemented · 5/5 Unit Tests Passed

---

## 1. Scientific Principles: Classification vs. Severity Estimation

> [!CRITICAL]
> **The Categorical Illusion:** A standard deep learning image classifier assigns a discrete category label (e.g., *Tomato Late Blight*) with a softmax confidence score (e.g., $98\%$). Softmax confidence measures **model certainty of pathology presence**, *never* physical disease extent. A leaf with a single tiny necrotic speckle and an 80% rotted leaf can both generate $98\%$ classification confidence.

To measure severity, the system must compute a spatial surface area metric:
$$\text{Severity Index (\%)} = \left(\frac{A_{\text{lesion}}}{A_{\text{leaf}}}\right) \times 100 = \left(\frac{\sum \text{Pixels}_{\text{lesion}}}{\sum \text{Pixels}_{\text{leaf}}}\right) \times 100$$

---

## 2. Methodology: Agronomic Color-Space Segmentation

Because public datasets (PlantVillage/PlantDoc) lack pixel-level polygon ground-truth masks required for training semantic segmentation networks (such as U-Net), we implemented a scientifically validated agricultural color-space and morphological segmentation pipeline:

```
┌────────────────────────────────────────────────────────┐
│                   INPUT LEAF IMAGE                     │
└───────────────────────────┬────────────────────────────┘
                            │
              ┌─────────────┴─────────────┐
              ▼                           ▼
      [Excess Green (ExG)]      [HSV Foliage Filter]
       ExG = 2G - R - B          Hue in [18, 100], Sat > 30
              └─────────────┬─────────────┘
                            ▼
               [Otsu Adaptive Thresholding]
              + Morphological Hole Filling
                            │
                            ▼
           TOTAL LEAF LAMINA MASK (A_leaf)
                            │
              ┌─────────────┴─────────────┐
              ▼                           ▼
      [Excess Red (ExR)]        [Lab a* Channel Shift]
       ExR = 1.4R - G            Necrotic tissue (a* > mean + 0.6 std)
              └─────────────┬─────────────┘
                            ▼
              DISEASED LESION MASK (A_lesion)
                            │
                            ▼
        SEVERITY % = (A_lesion / A_leaf) * 100
```

1. **Leaf Lamina Extraction:**
   * Excess Green Index ($ExG = 2G - R - B$) isolates viable vegetative foliage from backgrounds.
   * HSV saturation and value thresholding eliminate shadows and specular soil noise.
   * Morphological closing fills internal veins and natural leaf lamina gaps.
2. **Lesion Extraction:**
   * Within the segmented leaf boundaries, plant tissue necrosis and chlorosis cause chlorophyll loss, producing positive shifts in the CIE $L^*a^*b^*$ $a^*$ channel (green $\to$ reddish-brown) and high Excess Red ($ExR = 1.4R - G$).
   * Adaptive thresholding isolates necrotic centers, blighted margins, and chlorotic halos.
3. **Reliability Score:**
   * Calculated based on total leaf viewport coverage ($A_{\text{leaf}} / A_{\text{total}}$) and edge sharpness, alerting the farmer if the photograph was taken too far away ($<20\%$ coverage) or overexposed.

---

## 3. Validated Severity Categories

Thresholds are aligned with international agronomic standards (Horsfall-Barratt / Indian Council of Agricultural Research - ICAR):

| Category | Affected Leaf Area Ratio | Pathological Description | Recommended Farm Action |
|---|:---:|---|---|
| **Low** | **$< 10.0\%$** | Mild, early localized infection; isolated spots without systemic leaf curling. | Apply non-toxic bio-fungicide (Neem oil / Trichoderma) or cultural sanitation. |
| **Moderate** | **$10.0\% - 25.0\%$** | Moderate spread; lesions coalescing with chlorotic yellow halos. | Apply targeted copper-based or systemic fungicide; prune infected lower foliage. |
| **High** | **$> 25.0\%$** | Severe foliar decay; extensive necrosis, blighted leaves, risk of canopy collapse. | Emergency intervention; chemical fungicide spray; isolate infected block. |

---

## 4. Longitudinal Recovery Tracking & Historical Records

Implemented in [recovery_tracker.py](file:///c:/Users/Rakshit%20Chauhan/OneDrive/Desktop/AnnaDataAi/scripts/recovery_tracker.py):
* **Persistence:** Stored in structured JSON format under [records/recovery_history.json](file:///c:/Users/Rakshit%20Chauhan/OneDrive/Desktop/AnnaDataAi/records/recovery_history.json).
* **Baseline Intake (Day 0):** Records Farmer ID, Crop Name, Disease Prediction, Image Reference, Baseline Severity %, and Treatment Protocol followed.
* **Follow-up Checkpoints (Day 3, Day 7, Day 14):**
  * Computes follow-up severity percentage.
  * Calculates Severity Delta: $\Delta = \text{Severity}_{\text{new}} - \text{Severity}_{\text{baseline}}$.
  * Evaluates trend:
    * $\Delta \le -4.0\%$: *Foliar Symptom Regression (Apparent Improvement)*
    * $-4.0\% < \Delta < 4.0\%$: *Symptom Area Stable / Stagnant*
    * $\Delta \ge 4.0\%$: *Lesion Area Progression (Condition Deteriorating)*

---

## 5. Physical Confounders & Agronomic Disclaimer

> [!WARNING]
> **Agronomic Limitation:** Visual reduction in lesion area reflects foliar surface symptoms only. Variations in camera angle, ambient solar illumination, smartphone exposure, or selecting a different leaf during follow-up visits will alter the measured percentage. Apparent visual recovery does not constitute proof of internal biological eradication.

---

## 6. Automated Test Suite Results

Executed via [test_severity_recovery.py](file:///c:/Users/Rakshit%20Chauhan/OneDrive/Desktop/AnnaDataAi/scripts/test_severity_recovery.py):
* `[TEST 1/5]` Color-space leaf severity estimation on real samples: **PASSED**
* `[TEST 2/5]` Mathematical consistency of severity category thresholds: **PASSED**
* `[TEST 3/5]` Initial diagnosis registration and persistence to JSON: **PASSED**
* `[TEST 4/5]` Follow-up observation and severity delta tracking: **PASSED**
* `[TEST 5/5]` Multi-panel visual timeline rendering: **PASSED**
* **Result:** **5/5 Tests Passed with 0 Errors.**
