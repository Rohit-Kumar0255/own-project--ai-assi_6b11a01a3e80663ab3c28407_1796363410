/**
 * AnnadataAI - End-to-End Integration Test Suite
 * 
 * Verifies live full-stack integration:
 * 1. Health checks on Node.js (port 5000) and Python FastAPI (port 5001)
 * 2. Farmer registration and JWT authentication
 * 3. Crop plot registration
 * 4. Actual tomato leaf photograph upload via multipart/form-data
 * 5. Node.js -> Python microservice communication
 * 6. Real MobileNetV2 classification and ExG severity assessment
 * 7. MongoDB Atlas persistence in 'diseasediagnoses'
 * 8. ICAR treatment retrieval from Atlas 'treatmentrecords'
 * 9. Diagnosis history retrieval for authenticated farmer
 * 10. Single diagnosis retrieval with role-based checks
 * 11. Edge Case: Missing image payload (HTTP 400)
 * 12. Edge Case: Missing cropRecordId (HTTP 400)
 * 13. Edge Case: Unsupported file format (.txt) (HTTP 400)
 * 14. Edge Case: Low-confidence prediction & automated expert triage escalation
 * 15. Security: Cross-farmer unauthorized diagnosis access rejection (HTTP 403)
 * 16. Resilience: Python microservice unavailable handling (HTTP 503, no crash)
 * 17. Atlas database hygiene and test record cleanup
 */

const assert = require('assert');
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');

// Load environment configuration
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const env = require('../src/config/env');
const { connectDB, disconnectDB } = require('../src/config/db');
const { User, CropRecord, DiseaseDiagnosis, ExpertReview, Notification, TreatmentRecord } = require('../src/models');
const aiService = require('../src/services/aiService');

const NODE_BASE_URL = `http://127.0.0.1:${env.PORT || 5000}`;
const PYTHON_BASE_URL = env.PYTHON_INFERENCE_URL || 'http://127.0.0.1:5001';

// Real leaf image fixtures from dataset
const EARLY_BLIGHT_IMAGE = path.resolve(__dirname, '../../dataset/cleaned/Tomato___early_blight/plantdoc_039b47d574bc4bb8a14259a1cd96a741_7d9c5c69.jpg');
const HEALTHY_IMAGE = path.resolve(__dirname, '../../dataset/cleaned/Tomato___healthy/plantdoc_003.JPG_b070fe8f.jpg');

// Test state
let farmer1Token = null;
let farmer1User = null;
let farmer1CropPlot = null;
let farmer1Diagnosis = null;

let farmer2Token = null;
let farmer2User = null;

const testResults = [];

function recordTest(testNumber, name, status, details = '') {
  testResults.push({ testNumber, name, status, details });
  const icon = status === 'PASS' ? '✔ [PASS]' : '✖ [FAIL]';
  console.log(`  ${icon} Test ${testNumber}: ${name}`);
  if (details) {
    console.log(`         Details: ${details}`);
  }
}

async function runE2ETests() {
  console.log('\n================================================================');
  console.log('       AnnadataAI End-to-End Live Integration Test Suite        ');
  console.log('================================================================\n');

  try {
    // -------------------------------------------------------------
    // PHASE 1: SERVICE AVAILABILITY CHECKS
    // -------------------------------------------------------------
    console.log('[PHASE 1] Checking Service Availability on Ports 5000 & 5001...');

    // Test 1: Node.js Backend Health Check
    try {
      const res = await fetch(`${NODE_BASE_URL}/api/health`);
      const data = await res.json();
      assert.strictEqual(res.status, 200);
      assert.strictEqual(data.status, 'healthy');
      recordTest(1, 'Node.js Backend Health Check (GET /api/health)', 'PASS', `Status: 200, Node Uptime: ${data.uptime.toFixed(1)}s`);
    } catch (err) {
      recordTest(1, 'Node.js Backend Health Check (GET /api/health)', 'FAIL', err.message);
    }

    // Test 2: Python AI Microservice Health Check
    try {
      const res = await fetch(`${PYTHON_BASE_URL}/health`);
      const data = await res.json();
      assert.strictEqual(res.status, 200);
      assert.strictEqual(data.status, 'healthy');
      assert.strictEqual(data.model_architecture, 'MobileNetV2');
      assert.strictEqual(data.num_classes, 4);
      recordTest(2, 'Python AI Microservice Health Check (GET /health)', 'PASS', `Status: 200, Architecture: ${data.model_architecture}, Classes: ${data.num_classes}`);
    } catch (err) {
      recordTest(2, 'Python AI Microservice Health Check (GET /health)', 'FAIL', err.message);
    }

    // -------------------------------------------------------------
    // PHASE 2: FARMER AUTHENTICATION & CROP REGISTRATION
    // -------------------------------------------------------------
    console.log('\n[PHASE 2] Testing Farmer Registration, Login & Plot Setup...');

    // Test 3: Farmer Registration
    try {
      const testEmail = `e2e.farmer1.${Date.now()}@annadata.ai`;
      const regRes = await fetch(`${NODE_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Balasaheb Shinde',
          email: testEmail,
          password: 'FarmerSecure@2026',
          role: 'farmer',
          phone: '+91 98223 45678',
          district: 'Nashik',
          state: 'Maharashtra',
          preferredLanguage: 'mr'
        })
      });
      const regData = await regRes.json();
      assert.strictEqual(regRes.status, 201);
      assert.ok(regData.token);
      assert.strictEqual(regData.user.role, 'farmer');
      farmer1Token = regData.token;
      farmer1User = regData.user;
      recordTest(3, 'Farmer Account Registration (POST /api/auth/register)', 'PASS', `Registered Farmer ID: ${farmer1User.id}, Email: ${farmer1User.email}`);
    } catch (err) {
      recordTest(3, 'Farmer Account Registration (POST /api/auth/register)', 'FAIL', err.message);
    }

    // Test 4: Farmer Login & JWT Verification
    try {
      const loginRes = await fetch(`${NODE_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: farmer1User.email,
          password: 'FarmerSecure@2026'
        })
      });
      const loginData = await loginRes.json();
      assert.strictEqual(loginRes.status, 200);
      assert.ok(loginData.token);
      assert.strictEqual(loginData.user.id, farmer1User.id);
      farmer1Token = loginData.token;
      recordTest(4, 'Farmer Authentication & JWT Acquisition (POST /api/auth/login)', 'PASS', `Token verified for user ${farmer1User.email}`);
    } catch (err) {
      recordTest(4, 'Farmer Authentication & JWT Acquisition (POST /api/auth/login)', 'FAIL', err.message);
    }

    // Test 5: Crop Plot Registration
    try {
      const cropRes = await fetch(`${NODE_BASE_URL}/api/crops`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${farmer1Token}`
        },
        body: JSON.stringify({
          plotName: 'North Polyhouse - Block 1',
          cropType: 'Tomato',
          variety: 'Abhinav (Syngenta)',
          sowingDate: '2026-10-01',
          areaAcres: 1.5,
          location: {
            village: 'Dindori',
            district: 'Nashik',
            state: 'Maharashtra'
          }
        })
      });
      const cropData = await cropRes.json();
      assert.strictEqual(cropRes.status, 201);
      assert.ok(cropData.crop && cropData.crop._id);
      assert.strictEqual(cropData.crop.plotName, 'North Polyhouse - Block 1');
      farmer1CropPlot = cropData.crop;
      recordTest(5, 'Crop Plot Registration (POST /api/crops)', 'PASS', `Crop ID: ${farmer1CropPlot._id}, Plot: ${farmer1CropPlot.plotName}`);
    } catch (err) {
      recordTest(5, 'Crop Plot Registration (POST /api/crops)', 'FAIL', err.message);
    }

    // -------------------------------------------------------------
    // PHASE 3: REAL AI INFERENCE & DIAGNOSIS PIPELINE
    // -------------------------------------------------------------
    console.log('\n[PHASE 3] Testing Real AI Diagnosis Pipeline with Tomato Leaf...');

    // Test 6: Verify Actual Leaf Image Exists
    try {
      assert.ok(fs.existsSync(EARLY_BLIGHT_IMAGE), `Image not found: ${EARLY_BLIGHT_IMAGE}`);
      const stats = fs.statSync(EARLY_BLIGHT_IMAGE);
      assert.ok(stats.size > 1000, `Image file is unexpectedly small: ${stats.size} bytes`);
      recordTest(6, 'Leaf Image Fixture Validation', 'PASS', `Path: ${path.basename(EARLY_BLIGHT_IMAGE)} (${stats.size} bytes)`);
    } catch (err) {
      recordTest(6, 'Leaf Image Fixture Validation', 'FAIL', err.message);
    }

    // Test 7 & 8 & 9: Upload Image -> Node.js -> Python -> MobileNetV2 -> Severity
    let diagnoseData = null;
    try {
      const fileBuffer = fs.readFileSync(EARLY_BLIGHT_IMAGE);
      const blob = new Blob([fileBuffer], { type: 'image/jpeg' });
      const formData = new FormData();
      formData.append('image', blob, path.basename(EARLY_BLIGHT_IMAGE));
      formData.append('cropRecordId', farmer1CropPlot._id);
      formData.append('farmerNotes', 'Lower foliage displays target-like dark concentric rings with yellowing margins.');

      const diagRes = await fetch(`${NODE_BASE_URL}/api/diagnosis/diagnose`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${farmer1Token}`
        },
        body: formData
      });

      diagnoseData = await diagRes.json();
      assert.strictEqual(diagRes.status, 201);
      assert.strictEqual(diagnoseData.success, true);
      assert.ok(diagnoseData.diagnosis);

      farmer1Diagnosis = diagnoseData.diagnosis;

      // Validate MobileNetV2 Prediction
      assert.strictEqual(farmer1Diagnosis.diseaseName, 'Tomato___early_blight');
      assert.ok(farmer1Diagnosis.confidenceScore >= 0.85, `Confidence was ${farmer1Diagnosis.confidenceScore}, expected >= 0.85`);
      assert.strictEqual(farmer1Diagnosis.confidenceTier, 'HIGH');
      assert.strictEqual(farmer1Diagnosis.diagnosticStatus, 'CONFIRMED');

      recordTest(7, 'Node.js to Python Microservice Image Dispatch', 'PASS', `Received 201 Created from ${NODE_BASE_URL}/api/diagnosis/diagnose`);
      recordTest(8, 'MobileNetV2 Real Neural Prediction', 'PASS', `Disease: ${farmer1Diagnosis.diseaseName}, Confidence: ${(farmer1Diagnosis.confidenceScore * 100).toFixed(2)}%, Tier: ${farmer1Diagnosis.confidenceTier}`);

      // Validate Color-Space Severity Analysis
      assert.ok(farmer1Diagnosis.severity);
      assert.ok(typeof farmer1Diagnosis.severity.severityPercentage === 'number');
      assert.ok(farmer1Diagnosis.severity.severityPercentage > 0);
      assert.ok(farmer1Diagnosis.severity.severityCategory);
      recordTest(9, 'Color-Space (ExG) Severity Assessment', 'PASS', `Severity: ${farmer1Diagnosis.severity.severityPercentage}%, Category: ${farmer1Diagnosis.severity.severityCategory}`);
    } catch (err) {
      recordTest(7, 'Node.js to Python Microservice Image Dispatch', 'FAIL', err.message);
      recordTest(8, 'MobileNetV2 Real Neural Prediction', 'FAIL', err.message);
      recordTest(9, 'Color-Space (ExG) Severity Assessment', 'FAIL', err.message);
    }

    // -------------------------------------------------------------
    // PHASE 4: DATABASE PERSISTENCE & ICAR TREATMENT RETRIEVAL
    // -------------------------------------------------------------
    console.log('\n[PHASE 4] Testing MongoDB Atlas Persistence & Treatment Retrieval...');

    // Test 10: Verify Diagnosis Record Persisted on MongoDB Atlas
    try {
      await connectDB();
      const savedDoc = await DiseaseDiagnosis.findById(farmer1Diagnosis.id);
      assert.ok(savedDoc, 'Diagnosis document not found in MongoDB Atlas');
      assert.strictEqual(savedDoc.farmerId.toString(), farmer1User.id);
      assert.strictEqual(savedDoc.cropRecordId.toString(), farmer1CropPlot._id);
      assert.strictEqual(savedDoc.diseaseName, 'Tomato___early_blight');
      assert.strictEqual(savedDoc.confidenceScore, farmer1Diagnosis.confidenceScore);
      recordTest(10, 'MongoDB Atlas Persistence (diseasediagnoses collection)', 'PASS', `Verified Document ID: ${savedDoc._id} on Atlas host: ${mongoose.connection.host}`);
    } catch (err) {
      recordTest(10, 'MongoDB Atlas Persistence (diseasediagnoses collection)', 'FAIL', err.message);
    }

    // Test 11: Matching ICAR Treatment Retrieval
    try {
      assert.ok(diagnoseData.verifiedTreatment, 'verifiedTreatment is missing from diagnosis response');
      const treatment = diagnoseData.verifiedTreatment;
      assert.strictEqual(treatment.diseaseName, 'Tomato___early_blight');
      assert.ok(treatment.commonName.includes('Early Blight') || treatment.commonName.includes('अगेती झुलसा'));
      assert.ok(treatment.pathogen.includes('Alternaria solani'));
      assert.ok(treatment.chemicalRemedy && treatment.chemicalRemedy.chemicalName);
      assert.ok(treatment.organicRemedy && treatment.organicRemedy.formulation);
      assert.ok(treatment.preventiveMeasures && treatment.preventiveMeasures.length > 0);
      recordTest(11, 'Verified ICAR Treatment Retrieval from Atlas (treatmentrecords)', 'PASS', `Common Name: "${treatment.commonName}", Pathogen: ${treatment.pathogen}, Chemical: ${treatment.chemicalRemedy.chemicalName}`);
    } catch (err) {
      recordTest(11, 'Verified ICAR Treatment Retrieval from Atlas (treatmentrecords)', 'FAIL', err.message);
    }

    // -------------------------------------------------------------
    // PHASE 5: DIAGNOSIS HISTORY & DETAIL RETRIEVAL
    // -------------------------------------------------------------
    console.log('\n[PHASE 5] Testing Farmer Diagnosis History & Detail Endpoints...');

    // Test 12: Diagnosis History Retrieval
    try {
      const historyRes = await fetch(`${NODE_BASE_URL}/api/diagnosis/history`, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${farmer1Token}` }
      });
      const historyData = await historyRes.json();
      assert.strictEqual(historyRes.status, 200);
      assert.strictEqual(historyData.success, true);
      assert.ok(historyData.diagnoses && historyData.diagnoses.length >= 1);
      
      const found = historyData.diagnoses.find(d => d._id === farmer1Diagnosis.id);
      assert.ok(found, 'Created diagnosis not present in history response');
      assert.ok(found.cropRecordId && found.cropRecordId.plotName);
      recordTest(12, 'Farmer Diagnosis History Retrieval (GET /api/diagnosis/history)', 'PASS', `Total Records: ${historyData.total}, Populated Plot: "${found.cropRecordId.plotName}"`);
    } catch (err) {
      recordTest(12, 'Farmer Diagnosis History Retrieval (GET /api/diagnosis/history)', 'FAIL', err.message);
    }

    // Test 13: Single Diagnosis Detail Retrieval
    try {
      const detailRes = await fetch(`${NODE_BASE_URL}/api/diagnosis/${farmer1Diagnosis.id}`, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${farmer1Token}` }
      });
      const detailData = await detailRes.json();
      assert.strictEqual(detailRes.status, 200);
      assert.strictEqual(detailData.success, true);
      assert.strictEqual(detailData.diagnosis._id, farmer1Diagnosis.id);
      assert.strictEqual(detailData.diagnosis.farmerId._id, farmer1User.id);
      assert.ok(detailData.treatment, 'Matching treatment not embedded in detail response');
      recordTest(13, 'Single Diagnosis Record Retrieval (GET /api/diagnosis/:id)', 'PASS', `Found Record: ${detailData.diagnosis._id}, Matched Treatment: ${detailData.treatment.commonName}`);
    } catch (err) {
      recordTest(13, 'Single Diagnosis Record Retrieval (GET /api/diagnosis/:id)', 'FAIL', err.message);
    }

    // -------------------------------------------------------------
    // PHASE 6: EDGE CASES, VALIDATIONS & SECURITY GUARDS
    // -------------------------------------------------------------
    console.log('\n[PHASE 6] Testing Edge Cases, Validations, and Security Controls...');

    // Test 14: Invalid Image Upload (Empty Multipart Payload)
    try {
      const emptyForm = new FormData();
      emptyForm.append('cropRecordId', farmer1CropPlot._id);

      const invalidRes = await fetch(`${NODE_BASE_URL}/api/diagnosis/diagnose`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${farmer1Token}` },
        body: emptyForm
      });
      const invalidData = await invalidRes.json();
      assert.strictEqual(invalidRes.status, 400);
      assert.strictEqual(invalidData.success, false);
      assert.ok(invalidData.error.includes('Please upload a leaf photograph'));
      recordTest(14, 'Edge Case: Missing Image Upload Payload', 'PASS', `Status: 400, Error: "${invalidData.error}"`);
    } catch (err) {
      recordTest(14, 'Edge Case: Missing Image Upload Payload', 'FAIL', err.message);
    }

    // Test 15: Missing Crop Plot ID
    try {
      const fileBuffer = fs.readFileSync(EARLY_BLIGHT_IMAGE);
      const blob = new Blob([fileBuffer], { type: 'image/jpeg' });
      const noCropForm = new FormData();
      noCropForm.append('image', blob, 'leaf.jpg');

      const noCropRes = await fetch(`${NODE_BASE_URL}/api/diagnosis/diagnose`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${farmer1Token}` },
        body: noCropForm
      });
      const noCropData = await noCropRes.json();
      assert.strictEqual(noCropRes.status, 400);
      assert.strictEqual(noCropData.success, false);
      assert.ok(noCropData.error.includes('Crop plot ID (cropRecordId) is required'));
      recordTest(15, 'Edge Case: Missing cropRecordId Parameter', 'PASS', `Status: 400, Error: "${noCropData.error}"`);
    } catch (err) {
      recordTest(15, 'Edge Case: Missing cropRecordId Parameter', 'FAIL', err.message);
    }

    // Test 16: Unsupported Image Format (.txt file upload)
    try {
      const textBuffer = Buffer.from('This is a plain text file, not a plant leaf photograph.');
      const textBlob = new Blob([textBuffer], { type: 'text/plain' });
      const badFormatForm = new FormData();
      badFormatForm.append('image', textBlob, 'notes.txt');
      badFormatForm.append('cropRecordId', farmer1CropPlot._id);

      const badFormatRes = await fetch(`${NODE_BASE_URL}/api/diagnosis/diagnose`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${farmer1Token}` },
        body: badFormatForm
      });
      const badFormatData = await badFormatRes.json();
      assert.strictEqual(badFormatRes.status, 400);
      assert.strictEqual(badFormatData.success, false);
      assert.ok(badFormatData.error.includes('Invalid image type'));
      recordTest(16, 'Edge Case: Unsupported File Format Rejection (.txt)', 'PASS', `Status: 400, Error: "${badFormatData.error}"`);
    } catch (err) {
      recordTest(16, 'Edge Case: Unsupported File Format Rejection (.txt)', 'FAIL', err.message);
    }

    // Test 17: Low-Confidence Prediction & Automated Expert Triage Escalation
    try {
      // Use the healthy leaf image which MobileNetV2 gives 0.4884 (<0.60) / LOW tier
      const lowConfBuffer = fs.readFileSync(HEALTHY_IMAGE);
      const lowConfBlob = new Blob([lowConfBuffer], { type: 'image/jpeg' });
      const triageForm = new FormData();
      triageForm.append('image', lowConfBlob, path.basename(HEALTHY_IMAGE));
      triageForm.append('cropRecordId', farmer1CropPlot._id);
      triageForm.append('farmerNotes', 'Testing automated triage policy under low confidence conditions.');

      const triageRes = await fetch(`${NODE_BASE_URL}/api/diagnosis/diagnose`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${farmer1Token}` },
        body: triageForm
      });
      const triageData = await triageRes.json();
      assert.strictEqual(triageRes.status, 201);
      assert.strictEqual(triageData.success, true);
      assert.strictEqual(triageData.diagnosis.expertReviewRequested, true);
      assert.ok(triageData.diagnosis.expertReviewId);

      // Verify ExpertReview document in MongoDB Atlas
      const reviewDoc = await ExpertReview.findById(triageData.diagnosis.expertReviewId);
      assert.ok(reviewDoc, 'ExpertReview document not found on MongoDB Atlas');
      assert.strictEqual(reviewDoc.status, 'pending');
      assert.strictEqual(reviewDoc.escalationReason, 'low_confidence');

      // Verify Notification document in MongoDB Atlas
      const notifDoc = await Notification.findOne({
        userId: farmer1User.id,
        referenceId: reviewDoc._id
      });
      assert.ok(notifDoc, 'Notification document not found on MongoDB Atlas');
      assert.strictEqual(notifDoc.type, 'expert_assignment');

      recordTest(17, 'Low-Confidence Automated Expert Triage Escalation', 'PASS', `Confidence: ${(triageData.diagnosis.confidenceScore * 100).toFixed(1)}% (LOW), EscalationReason: "${reviewDoc.escalationReason}", Review ID: ${reviewDoc._id}`);
    } catch (err) {
      recordTest(17, 'Low-Confidence Automated Expert Triage Escalation', 'FAIL', err.message);
    }

    // Test 18: Security & Authorization Guard (Farmer 2 accessing Farmer 1 diagnosis)
    try {
      // Register Farmer 2
      const f2Email = `e2e.farmer2.${Date.now()}@annadata.ai`;
      const f2Reg = await fetch(`${NODE_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Suresh Patil',
          email: f2Email,
          password: 'Farmer2Password!2026',
          role: 'farmer',
          phone: '+91 98229 99999',
          district: 'Pune',
          state: 'Maharashtra'
        })
      });
      const f2Data = await f2Reg.json();
      assert.strictEqual(f2Reg.status, 201);
      farmer2Token = f2Data.token;
      farmer2User = f2Data.user;

      // Farmer 2 attempts to access Farmer 1's diagnosis
      const unauthRes = await fetch(`${NODE_BASE_URL}/api/diagnosis/${farmer1Diagnosis.id}`, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${farmer2Token}` }
      });
      const unauthData = await unauthRes.json();
      assert.strictEqual(unauthRes.status, 403);
      assert.strictEqual(unauthData.success, false);
      assert.strictEqual(unauthData.error, 'Unauthorized access to this diagnosis');
      recordTest(18, 'Authorization Guard: Cross-Farmer Diagnosis Access Rejection', 'PASS', `Status: 403 Forbidden, Error: "${unauthData.error}"`);
    } catch (err) {
      recordTest(18, 'Authorization Guard: Cross-Farmer Diagnosis Access Rejection', 'FAIL', err.message);
    }

    // Test 19: Python Service Unavailability Simulation
    try {
      const origBaseUrl = aiService.baseUrl;
      aiService.baseUrl = 'http://127.0.0.1:59999'; // Non-existent port
      let caughtError = null;

      try {
        await aiService.predictImage(EARLY_BLIGHT_IMAGE);
      } catch (e) {
        caughtError = e;
      } finally {
        aiService.baseUrl = origBaseUrl; // Restore immediately
      }

      assert.ok(caughtError, 'Expected aiService.predictImage to throw an error when Python service is unavailable');
      assert.strictEqual(caughtError.statusCode, 503);
      assert.ok(caughtError.message.includes('Failed to connect to Python AI Inference service'));
      
      // Verify Node server is still running and healthy
      const healthCheck = await fetch(`${NODE_BASE_URL}/api/health`);
      assert.strictEqual(healthCheck.status, 200);

      recordTest(19, 'Resilience: Python AI Microservice Offline Simulation', 'PASS', `Caught StatusCode: 503, Message: "${caughtError.message}", Node server remained alive`);
    } catch (err) {
      recordTest(19, 'Resilience: Python AI Microservice Offline Simulation', 'FAIL', err.message);
    }

    // -------------------------------------------------------------
    // PHASE 7: DATA HYGIENE & CLEANUP
    // -------------------------------------------------------------
    console.log('\n[PHASE 7] Cleaning up Test Accounts and Diagnoses from MongoDB Atlas...');

    try {
      await connectDB();
      const userIds = [farmer1User ? farmer1User.id : null, farmer2User ? farmer2User.id : null].filter(Boolean);
      
      const delDiag = await DiseaseDiagnosis.deleteMany({ farmerId: { $in: userIds } });
      const delReview = await ExpertReview.deleteMany({ farmerId: { $in: userIds } });
      const delNotif = await Notification.deleteMany({ userId: { $in: userIds } });
      const delCrop = await CropRecord.deleteMany({ farmerId: { $in: userIds } });
      const delUsers = await User.deleteMany({ _id: { $in: userIds } });

      recordTest(20, 'MongoDB Atlas Test Data Hygiene & Clean Deletion', 'PASS', 
        `Cleaned: ${delUsers.deletedCount} Users, ${delCrop.deletedCount} Crops, ${delDiag.deletedCount} Diagnoses, ${delReview.deletedCount} Reviews, ${delNotif.deletedCount} Notifications`);
    } catch (err) {
      recordTest(20, 'MongoDB Atlas Test Data Hygiene & Clean Deletion', 'FAIL', err.message);
    }

  } catch (fatalErr) {
    console.error('\n[FATAL TEST RUNNER ERROR]:', fatalErr);
  } finally {
    await disconnectDB();
  }

  // Summary Report
  console.log('\n================================================================');
  console.log('                 END-TO-END TEST SUITE SUMMARY                  ');
  console.log('================================================================');
  const passCount = testResults.filter(t => t.status === 'PASS').length;
  const failCount = testResults.filter(t => t.status === 'FAIL').length;
  console.log(`TOTAL TESTS EXECUTED : ${testResults.length}`);
  console.log(`PASSED               : ${passCount}`);
  console.log(`FAILED               : ${failCount}`);
  console.log(`SUCCESS RATE         : ${((passCount / testResults.length) * 100).toFixed(1)}%`);
  console.log('================================================================\n');

  if (failCount > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runE2ETests();
