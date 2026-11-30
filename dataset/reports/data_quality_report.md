# AnnadataAI - Data Cleaning & Quality Audit Report
**Date:** 2026-11-19
**Stage:** Data Cleaning, Quality Filtering & Standardization

## 1. Executive Summary
- **Total Raw Images Scanned:** 9533
- **Total Cleaned & Verified Images Retained:** 6975 (73.2%)
- **Corrupted / Unreadable Images Removed:** 0
- **Exact Bitwise Duplicates Removed (SHA256):** 49
- **Low Quality Images Removed (Blur / Resolution):** 11
- **Non-Target Class Images Filtered:** 2498
- **Images Flagged for Manual Review:** 17

## 2. Class Distribution (Before vs. After Cleaning)
| Canonical Target Class | Count Before Cleaning | Count After Cleaning | Retained % | Quality Filter Delta |
|---|:---:|:---:|:---:|:---:|
| `Tomato___early_blight` | 1097 | **1087** | 99.1% | -10 |
| `Tomato___late_blight` | 2030 | **2008** | 98.9% | -22 |
| `Tomato___healthy` | 1662 | **1643** | 98.9% | -19 |
| `Tomato___bacterial_spot` | 2246 | **2237** | 99.6% | -9 |

- **Post-Cleaning Class Imbalance Ratio ($N_{max} / N_{min}$):** **2.06:1**
- **Imbalance Mitigation:** Weighted Cross-Entropy Loss and stratified sampling are recommended for model training.

## 3. Directory Verification
- `dataset/raw/`: Preserved completely unmodified in its original state.
- `dataset/cleaned/`: Segregated into clean per-class folders with standardized naming (`source_stem_sha8.ext`).
- `dataset/metadata/cleaning_log.csv`: Full audit trail of every accepted and removed file.
- `dataset/metadata/flagged_for_manual_review.csv`: Suspicious and near-duplicate images flagged for agronomist review.

## 4. Next Step & Training Gate
> [!IMPORTANT]
> Data cleaning and quality audit complete. As instructed, model training has **NOT** been started.
> Awaiting user sign-off on the cleaned dataset inventory.