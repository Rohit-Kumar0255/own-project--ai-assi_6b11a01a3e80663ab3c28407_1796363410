# AnnadataAI Backend & AI Integration Architecture Report

## 1. Executive Summary

This document details the complete design, implementation, and verification of the **AnnadataAI** enterprise backend. Built with **Node.js**, **Express.js**, **MongoDB (Mongoose)**, and integrated with the dedicated **Python AI Microservice** (FastAPI/Uvicorn running MobileNetV2), this service provides production-ready crop disease diagnosis, disease severity quantification, recovery tracking, expert agronomic triage, and regional weather risk alerting for Indian agriculture.

---

## 2. Architecture Overview

```
+----------------------------------------------------------------------------------------------------+
|                                         FARMER CLIENT                                              |
|                               (Web / Mobile Progressive Web App)                                   |
+-------------------------------------------------+--------------------------------------------------+
                                                  |
                                                  | HTTPS (JWT Bearer Token / Multipart Form Data)
                                                  v
+-------------------------------------------------+--------------------------------------------------+
|                                    NODE.JS / EXPRESS.JS BACKEND                                    |
|                                       (Port 5000 / Dynamic)                                        |
|                                                                                                    |
|  +------------------------+  +------------------------+  +---------------------------------------+  |
|  |   Auth & RBAC Guards   |  |   Multer Image Upload  |  |      Centralized Error Handler        |  |
|  |  (Farmer/Expert/Admin) |  |   (Validation <= 5MB)  |  |    (Mongoose, Cast, Multer, 500)      |  |
|  +------------------------+  +------------------------+  +---------------------------------------+  |
|                                                                                                    |
|  API Route Namespaces:                                                                             |
|    - /api/auth       : Registration, Login, JWT verification, Password management                  |
|    - /api/farmers    : Profile management, plot count, localized telemetry                         |
|    - /api/crops      : Crop record lifecycle (Tomato plots, sowing dates, soil/irrigation)         |
|    - /api/diagnosis  : Image upload, AI diagnosis trigger, automated expert triage                 |
|    - /api/treatments : ICAR-verified agronomic knowledge base (Organic & Chemical)                 |
|    - /api/recovery   : Longitudinal recovery checkpoints & severity delta tracking                 |
|    - /api/experts    : Expert review case queue, agronomist diagnosis feedback                     |
|    - /api/weather    : Regional micro-climate alerts & fungal spore risk computation               |
|    - /api/admin      : System analytics, role administration, knowledge base management            |
+-------------------+-----------------------------+------------------------------------+-------------+
                    |                             |                                    |
                    | (Mongoose ODM)              | Server-to-Server                   | Internal
                    v                             | Local Loopback (HTTP)              v
+-------------------+--------------------+        v                          +---------+-------------+
|               MONGODB                  |  +-----+--------------------+     |    BACKEND UPLOADS    |
|   (Local / In-Memory Auto Fallback)    |  |     PYTHON AI SERVICE    |     |   (backend/uploads/)  |
|                                        |  |   (FastAPI / Port 5001)  |     |                       |
| Collections:                           |  |                          |     | - Original leaf photos|
|   1. users                             |  | - AnnadataPredictor      |     | - Diagnostic overlays |
|   2. croprecords                       |  |   (MobileNetV2, 93.81%)  |     | - Recovery checkpoints|
|   3. diseasediagnoses                  |  | - Severity Analyzer      |     +-----------------------+
|   4. treatmentrecords                  |  |   (ExG + Lab Necrosis)   |
|   5. recoverymonitorings               |  | - Confidence Gating      |
|   6. expertreviews                     |  +--------------------------+
|   7. weatheralerts                     |
+----------------------------------------+
```

---

## 3. Database Schema Design (7 Mongoose Models)

| Model Name | Primary Responsibility | Key Fields & Indexes |
| :--- | :--- | :--- |
| `User` | Role-based identity & profile | `name`, `email` (unique), `password` (bcrypt hashed), `role` (`farmer`, `expert`, `admin`), `district`, `state`, `preferredLanguage`, `specialization` |
| `CropRecord` | Farmer field & plot registration | `farmerId` (ref: User), `cropType`, `variety`, `plotName`, `areaAcres`, `sowingDate`, `soilType`, `irrigationType`, `status` (`active`, `harvested`) |
| `DiseaseDiagnosis` | Diagnostic AI scan records | `farmerId`, `cropRecordId`, `imagePath`, `diseaseName`, `confidenceScore`, `confidenceTier`, `diagnosticStatus`, `severityAssessment`, `weatherContext` |
| `TreatmentRecord` | ICAR agronomic guidance | `diseaseName` (unique), `commonName`, `pathogen`, `organicRemedy`, `chemicalRemedy`, `culturalPractices`, `safetyPrecautions`, `withdrawalDays`, `icarReference` |
| `RecoveryMonitoring` | Longitudinal progress tracking | `diagnosisId`, `farmerId`, `checkpointNumber`, `daysSinceDiagnosis`, `severityPercentage`, `severityDelta`, `observationStatus` (`improving`, `stagnant`, `deteriorating`) |
| `ExpertReview` | Human-in-the-loop agronomy queue | `diagnosisId`, `farmerId`, `assignedExpertId`, `status` (`pending`, `in_review`, `completed`), `expertDiagnosis`, `expertNotes`, `recommendedTreatment` |
| `WeatherAlert` | Micro-climate disease forecasting | `district`, `temperature`, `humidity`, `rainRisk`, `fungalRiskLevel` (`Low`, `Moderate`, `High`), `alertMessage`, `actionableAdvice`, `validUntil` |

---

## 4. Secure Server-to-Server AI Architecture

### 4.1 Threat Model & Isolation
In traditional naive implementations, frontend mobile or web apps invoke AI inference endpoints directly, which leaks model topology, proprietary weights, or cloud credentials. In **AnnadataAI**, all external client interactions terminate at the Node.js API Gateway:
1. **Zero Client Leakage:** The Python AI inference service runs bound to internal loopback (`127.0.0.1:5001`) and is completely unexposed to public networks.
2. **Strict Ingestion Validation:** Multer ensures only valid image MIME types (`image/jpeg`, `image/png`, `image/webp`) under $5\text{ MB}$ are accepted before any inference is scheduled.
3. **Internal Zero-Copy Handshake:** When an image is accepted, Node.js stores it on disk with an unguessable filename (`backend/uploads/crop_<timestamp>_<uuid>.jpg`) and hands off the local path to the Python worker via HTTP POST JSON (`{"image_path": "..."}`). This eliminates binary re-serialization overhead.

---

## 5. Confidence Gating & Expert Triage Policy

| Confidence Score | Confidence Tier | Diagnostic Status | Automated System Action |
| :--- | :--- | :--- | :--- |
| $\ge 85\%$ | **High** | `DEFINITIVE_PREDICTION` | Diagnostic result and verified ICAR treatment returned directly to the farmer. |
| $60\% - 84.9\%$ | **Medium** | `UNCERTAIN_PREDICTION` | Preliminary prediction shown with warning; case is **automatically queued** in `ExpertReview` (`status: pending`). |
| $< 60\%$ | **Low** | `UNRELIABLE_PREDICTION` | No definitive disease label declared; prompt farmer for clearer photography; **automatically assigned** to expert triage. |

---

## 6. Longitudinal Recovery & Severity Delta Algorithm

For a given crop plot diagnosed at baseline $t_0$ with severity $S_0$:
At each subsequent checkpoint $k$ ($t_k$ days later):
$$\Delta S_k = S_k - S_{k-1}$$
$$\text{Status} = \begin{cases} \text{"improving"} & \text{if } \Delta S_k \le -1.0\% \\ \text{"deteriorating"} & \text{if } \Delta S_k \ge +1.5\% \\ \text{"stagnant"} & \text{otherwise} \end{cases}$$

This mathematical metric is tracked across repeated follow-up leaf photographs to give the farmer objective, quantitative proof of treatment efficacy.
