# AnnadataAI — Frontend Development & UI/UX Architecture Report

## 1. Executive Summary

This document presents the frontend architecture and user interface implementation for **AnnadataAI — From Crop Diagnosis to Recovery**. Designed specifically for Indian farmers, agricultural extension workers (KVKs), and agronomists, the application is built using **HTML5, CSS3, and Vanilla JavaScript (Fetch API)** without external frontend frameworks, ensuring maximum performance, zero compilation overhead, and reliable responsiveness on low-bandwidth rural networks.

---

## 2. Design Philosophy & Farmer-Centric UX

### 2.1 Visual Direction & Color Palette
* **Nature Green Primary (`#1b5e20`, `#2e7d32`):** Evokes vitality, healthy crops, and trust. High contrast ratio against white surfaces for outdoor daylight readability.
* **Clean White & Subtle Surfaces (`#ffffff`, `#f8faf8`, `#e8f5e9`):** Soft, non-glare backgrounds that prevent eye fatigue in sunlight.
* **Accessible Alert Accents:**
  * Red (`#d32f2f`): Late Blight / High severity outbreak.
  * Amber/Gold (`#f59e0b`): Moderate severity / Fungal sporulation warning.
  * Forest Green (`#2e7d32`): High confidence, healthy crop, or healing recovery.
  * Sky Blue (`#0288d1`): Weather alerts & general informational badges.

### 2.2 Digital Literacy & Accessibility
* **Bilingual Guidance:** Key section titles, buttons, and call-to-actions feature Hindi translations alongside English (e.g. *"Scan Crop / फोटो जांचें"*, *"Farmer Dashboard / किसान डैशबोर्ड"*, *"Recovery / फसल सुधार"*).
* **Large Touch Targets ($\ge 48\text{px}$):** Large, rounded action buttons with active tap states, designed for thumb navigation on budget smartphones.
* **Mobile-First Responsive Layout:** A dedicated mobile bottom navigation bar (`Home`, `Dashboard`, `Scan (Floating Center Button)`, `History`, `Kisan Sahayak`) provides instantaneous one-handed access on handheld devices.
* **Clear Photography Guide:** A visual "Do's and Don'ts" guide educates farmers on camera distance ($15\text{--}25\text{ cm}$), focus, and daylight conditions to ensure high-confidence AI classification.

---

## 3. Directory Structure

```
frontend/
  ├── css/
  │    ├── style.css           # Global design system (Tokens, cards, inputs, buttons, badges)
  │    └── responsive.css      # Mobile bottom nav, sidebar drawer, responsive grid breakpoints
  ├── js/
  │    ├── api.js              # Centralized Fetch API client with JWT & error handling
  │    ├── auth.js             # RBAC route guard, session storage & dynamic navbar profiles
  │    └── ui.js               # Farmer UI helpers: toasts, loaders, formatters, confidence badges
  ├── index.html               # 1. Landing page (Value prop, 4-step workflow, photo guide)
  ├── register.html            # 2. Farmer & Expert Registration
  ├── login.html               # 3. Farmer / Agronomist / Admin Login
  ├── dashboard.html           # 4. Farmer Dashboard (Plots, recent scans, weather alerts)
  ├── upload.html              # 5. Crop Image Upload (Camera capture, drag-drop, preview)
  ├── diagnosis.html           # 6. AI Diagnosis Result (Confidence, severity meter, ICAR treatments)
  ├── disease-details.html     # 7. Disease Atlas & Botanical Pathology Deep-Dive
  ├── treatment.html           # 8. ICAR Integrated Pest Management (Organic & Chemical Dosages)
  ├── recovery.html            # 9. Crop Recovery Progress Tracker & Severity Delta Logging
  ├── chatbot.html             # 10. Kisan Sahayak 24x7 Agronomy Conversational Assistant
  ├── history.html             # 11. Historical Diagnosis Browser & Plot Filtering
  ├── expert-review.html       # 12. Agronomist Clinical Evaluation & Prescription Portal
  ├── admin-dashboard.html     # 13. System Administration Console & Weather Broadcast
  └── expert-dashboard.html    # 14. Expert Case Triage Queue & Review Queue
```

---

## 4. Page Specifications & API Integration Map

| Page # | File Name | Route / Purpose | Connected Backend APIs | Key Interactive Features |
| :---: | :--- | :--- | :--- | :--- |
| **1** | `index.html` | Landing Page | Static / Express Root | 4-step workflow, supported Solanaceae diseases, camera photography guide |
| **2** | `register.html` | Farmer Registration | `POST /api/auth/register` | State/District dropdowns, language preference, role selector |
| **3** | `login.html` | Portal Login | `POST /api/auth/login` | Role-based redirection, demo credential pre-sets |
| **4** | `dashboard.html` | Farmer Dashboard | `GET /api/crops`, `GET /api/diagnosis/history`, `GET /api/weather/alerts` | Active plots list, weather advisory banner, new plot modal |
| **5** | `upload.html` | Leaf Image Upload | `GET /api/crops`, `POST /api/diagnosis/diagnose` | Camera/gallery triggers (`capture="environment"`), drag-drop, file size validation |
| **6** | `diagnosis.html` | Diagnostic Report | `GET /api/diagnosis/:id`, `POST /api/diagnosis/:id/request-expert-review` | Severity percentage meter, candidate probabilities, verified ICAR treatments, expert review trigger |
| **7** | `disease-details.html` | Disease Atlas | `GET /api/treatments/:diseaseName` | Visual foliar symptoms, disease triangle weather conditions, taxonomy |
| **8** | `treatment.html` | IPM Treatment Protocols | `GET /api/treatments` | Organic bio-fungicides vs chemical fungicides, dosages, pre-harvest waiting interval (PHI) |
| **9** | `recovery.html` | Recovery Tracker | `GET /api/recovery/:id`, `POST /api/recovery/:id/checkpoint` | Longitudinal checkpoint timeline, $\Delta S$ severity delta calculation, follow-up photo upload modal |
| **10** | `chatbot.html` | Kisan Sahayak AI | `POST /api/chatbot/ask` | Tappable prompt chips, symptoms analysis, localized weather risk advice |
| **11** | `history.html` | Diagnosis History | `GET /api/diagnosis/history`, `GET /api/crops` | Filter by crop plot, leaf thumbnail preview, report shortcuts |
| **12** | `expert-review.html` | Agronomist Review | `GET /api/experts/cases/:id`, `PUT /api/experts/cases/:id/review` | Dual pane: leaf evidence + clinical prescription form, case status updates |
| **13** | `admin-dashboard.html` | Admin Console | `GET /api/admin/stats`, `GET /api/admin/users`, `POST /api/admin/weather-alerts` | System analytics, user role promotions, regional weather broadcast modal |
| **14** | `expert-dashboard.html` | Expert Queue | `GET /api/experts/cases?status=...` | Pending triage queue, completed reviews, farmer query inspection |

---

## 5. Verification & Testing Evidence

1. **Asset & Integrity Verification (`backend/tests/verify_frontend.js`):**
   * Confirmed 100% presence and valid bytecode for all 14 HTML pages and 5 CSS/JS asset files.
2. **Server-to-Frontend Static Delivery Test (`backend/tests/test_server_frontend.js`):**
   * Express successfully delivered all 14 HTML pages with `HTTP 200 OK`.
   * Tested `POST /api/chatbot/ask` with query *"How do I treat bacterial leaf spot in Nashik?"* and verified instant response attaching ICAR Copper Oxychloride and Streptocycline treatment protocols.
