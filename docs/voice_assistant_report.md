# AnnadataAI — Local Language Chatbot & Voice Assistant Report

## 1. Executive Summary

This document details the implementation of the **AnnadataAI Local Language Chatbot & Voice Assistant ("Annadata Kisan Sahayak")**, engineered specifically for Indian farmers. The system enables natural voice and text communication in **Hindi (`hi-IN`)** and **English (`en-IN`)**, with an extensible architecture designed for regional Indian languages (Marathi, Telugu, Kannada).

---

## 2. Voice Assistant Pipeline Architecture

```
                                  [ FARMER ]
                                  │        ▲
               Voice Input (Audio)│        │ Speech Output (TTS)
                                  ▼        │
                  ┌────────────────────────┴────────────────────────┐
                  │          WEB SPEECH PLATFORM API               │
                  │                                                 │
                  │  1. SpeechRecognition (webkitSpeechRecognition) │
                  │     - Language: 'hi-IN' / 'en-IN'               │
                  │     - Interim results & live mic waveform       │
                  │                                                 │
                  │  2. SpeechSynthesis (SpeechSynthesisUtterance)  │
                  │     - Regional accents (hi-IN / en-IN voices)   │
                  │     - Markdown-free speakable audio playback    │
                  └────────────────────────┬────────────────────────┘
                                           │
                                           │ JSON { message, language, district }
                                           ▼
┌───────────────────────────────────────────────────────────────────────────────────┐
│                  CONVERSATIONAL NLU & CONTEXT RESOLUTION ENGINE                    │
│                                                                                   │
│  ├─ Language Detection: Devanagari regex [\u0900-\u097F] → Hindi / English        │
│  ├─ Intent Classification:                                                        │
│  │    • symptom_inquiry     ("yellow spots", "पीले धब्बे", "drying leaves")       │
│  │    • prevention_inquiry  ("how to prevent early blight", "रोकथाम कैसे करें")   │
│  │    • treatment_inquiry   ("how to treat late blight", "दवा", "उपचार")          │
│  │    • dosage_inquiry      ("dosage", "कितनी मात्रा")                            │
│  │    • recovery_inquiry    ("what to check after spray", "इलाज के बाद क्या देखें")│
│  │    • weather_inquiry     ("fungal risk", "मौसम चेतावनी")                       │
│  │    • out_of_scope        (Safe refusal for unsupported crops / queries)       │
│  │                                                                                │
│  ├─ Context Enrichment Pipeline:                                                  │
│  │    • Farmer's Active Crop Records (CropRecord)                                 │
│  │    • Most Recent Diagnostic AI Scan (DiseaseDiagnosis)                         │
│  │    • Longitudinal Recovery Progression (RecoveryMonitoring)                    │
│  │    • Regional Agrometeorological Warning (WeatherAlert)                        │
│  │    • Verified ICAR Treatments & Safety Intervals (TreatmentRecord)             │
│  │                                                                                │
│  └─ Response & Speech Generation:                                                 │
│       • Rich Markdown formatting for UI display                                   │
│       • Clean speakable text stripped of special characters for pleasant TTS      │
└───────────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Context-Aware Agricultural Resolution

When a farmer asks an ambiguous question such as:
> *"What medicine should I spray on my field?"* / *"मुझे अपने खेत में क्या डालना चाहिए?"*

Rather than offering generic or misleading advice, the conversational engine inspects the farmer's database context:
1. Identifies the most recent scan from `DiseaseDiagnosis` (e.g. *Tomato Early Blight* at $28.5\%$ severity on *Plot #4*).
2. Retrieves the ICAR-verified active ingredients (*Mancozeb 75% WP @ 2.5g/L* or *Amistar Top @ 1.0ml/L*).
3. Warns of the mandatory **7-day Pre-Harvest Waiting Period (PHI)**.
4. Alerts the farmer if relative humidity in their district exceeds critical fungal sporulation thresholds.

---

## 4. Safety Guardrails & Out-of-Scope Protection

* **Strict Chemical Safeguards:** The assistant never invents unverified chemical mixtures, unregistered off-label dosages, or dangerous pesticide recipes.
* **Scope Boundary Enforcement:** Queries outside the validated Solanaceous model scope (e.g. wheat, paddy, cotton, cryptocurrency) trigger a polite, informative response directing the farmer to their local **Krishi Vigyan Kendra (KVK)**.

---

## 5. Verification Test Suite Summary

The end-to-end integration test suite `backend/tests/test_chatbot.js` verified all functional requirements:

| Test Case | Scenario Tested | Outcome | Verification Detail |
| :---: | :--- | :---: | :--- |
| **1A** | English: Yellow spots symptom inquiry | **PASSED** | Correctly classified `symptom_inquiry` and returned diagnostic causes. |
| **1B** | English: Prevention inquiry | **PASSED** | Correctly classified `prevention_inquiry` and returned ICAR cultural practices. |
| **1C** | English: Drying leaves inquiry | **PASSED** | Correctly differentiated between bacterial and fungal necrosis. |
| **1D** | English: What to check after applying treatment | **PASSED** | Returned 4-step recovery inspection protocol and PHI waiting period. |
| **2A** | Hindi: अगेती झुलसा से बचाव कैसे करें? | **PASSED** | Native Devanagari response with drip irrigation and pruning advice. |
| **2B** | Hindi: दवा की सही मात्रा क्या है? | **PASSED** | Exact dilution rates in grams per liter and safety warnings. |
| **2C** | Hindi: इलाज के बाद क्या देखना चाहिए? | **PASSED** | Step-by-step recovery monitoring guide in natural Hindi. |
| **3** | Context-Aware Resolution | **PASSED** | Ambiguous spray query resolved to farmer's recent Early Blight diagnosis. |
| **4** | Out-of-Scope Guardrail | **PASSED** | Refused non-tomato queries and directed user to nearest KVK. |
| **5** | Voice TTS Sanitization | **PASSED** | Cleaned speakable text containing zero markdown artifacts. |
| **6** | Privacy Controls & Persistence | **PASSED** | Conversation saved in MongoDB `ChatMessage`; `DELETE` verified clean privacy wipe. |
