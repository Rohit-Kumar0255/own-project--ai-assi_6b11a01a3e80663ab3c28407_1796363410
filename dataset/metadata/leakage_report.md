# AnnadataAI - Data Leakage Prevention & Split Audit Report
**Generated:** 2026-11-19
**Random Seed:** 42

## 1. Split Allocation Summary
- **Training Set (Train):** 4880 images (69.96%)
- **Validation Set (Val):** 1045 images (14.98%)
- **Test Set (Test):** 1050 images (15.05%)
- **Total Dataset:** 6975 images

## 2. Leakage Verification Results
| Check Description | Tested Items | Overlapping Cross-Split Items | Leakage Status |
|---|:---:|:---:|:---:|
| Bitwise Identical Images (SHA256) | 6975 | **0** | **PASSED (ZERO LEAKAGE)** |
| Perceptual Near-Duplicate Groups (dHash) | 6968 | **0** | **PASSED (ZERO LEAKAGE)** |
| Conflicting Label Groups | 1 | **0** | **PASSED** |

## 3. Strict Isolation Protocol
- Group-aware stratification was enforced: any near-duplicate leaf images were clamped to the same partition.
- Test dataset is completely isolated and must never be touched during model selection, threshold tuning, or training.