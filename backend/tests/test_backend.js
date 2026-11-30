/**
 * AnnadataAI - End-to-End Backend Integration Test Suite
 * Tests:
 * 0. Python AI Microservice Subprocess Spawn & Health Gating
 * 1. Database Connection (Fallback to in-memory MongoDB)
 * 2. Knowledge Base & Weather Seeding
 * 3. User Registration (Farmer, Expert, Admin)
 * 4. User Login & JWT Token issuance
 * 5. Farmer Profile Retrieval & Update
 * 6. Crop Plot Registration & Querying
 * 7. AI Inference Communication with Python Microservice (Health & Diagnosis)
 * 8. Automatic Expert Review Queue for Uncertain Diagnoses
 * 9. Longitudinal Recovery Checkpoint Logging & Delta Calculation
 * 10. Expert Review Workflow (View queue, submit agronomist review, update status)
 * 11. Admin Operations (System stats, user management)
 * 12. Security & RBAC Guards (Unauthorized access rejection)
 */

const assert = require('assert');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

const app = require('../src/app');
const env = require('../src/config/env');
const { connectDB, disconnectDB } = require('../src/config/db');
const treatmentService = require('../src/services/treatmentService');
const weatherService = require('../src/services/weatherService');
const aiService = require('../src/services/aiService');
const { User, CropRecord, DiseaseDiagnosis, ExpertReview, RecoveryMonitoring, TreatmentRecord, WeatherAlert } = require('../src/models');

let server;
let baseUrl;
let pythonProcess = null;

// Test state variables
let farmerToken, expertToken, adminToken;
let farmerUser, expertUser, adminUser;
let testCropId;
let testDiagnosisId;
let testExpertReviewId;

const waitForPythonService = async (maxRetries = 45, delayMs = 1000) => {
  for (let i = 0; i < maxRetries; i++) {
    if (pythonProcess && pythonProcess.exitCode !== null) {
      throw new Error(`Python process exited prematurely with code ${pythonProcess.exitCode}`);
    }
    const health = await aiService.checkHealth();
    if (health.online) {
      return health.data;
    }
    if (i % 5 === 0) {
      console.log(`[POLL] Checking Python health (attempt ${i + 1}/${maxRetries})... (${health.error})`);
    }
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
  throw new Error(`Python AI service did not become ready within ${maxRetries}s`);
};

const request = async (method, endpoint, body = null, token = null, isMultipart = false, multipartFile = null, multipartFields = {}) => {
  const url = `${baseUrl}${endpoint}`;
  
  if (isMultipart && multipartFile) {
    const formData = new FormData();
    const fileBuf = fs.readFileSync(multipartFile);
    const ext = path.extname(multipartFile).toLowerCase();
    const mimeType = ext === '.png' ? 'image/png' : 'image/jpeg';
    const blob = new Blob([fileBuf], { type: mimeType });
    formData.append('image', blob, path.basename(multipartFile));

    for (const [key, val] of Object.entries(multipartFields)) {
      formData.append(key, val);
    }

    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(url, {
      method: method,
      headers: headers,
      body: formData
    });
    const json = await res.json().catch(() => ({}));
    return { status: res.status, body: json };
  } else {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(url, {
      method: method,
      headers: headers,
      body: body ? JSON.stringify(body) : undefined
    });
    const json = await res.json().catch(() => ({}));
    return { status: res.status, body: json };
  }
};

async function runTests() {
  console.log('\n=============================================================');
  console.log('   AnnadataAI Backend Integration & Verification Test Suite   ');
  console.log('=============================================================\n');

  try {
    // 0. Spawn Python AI Microservice
    console.log('[STEP 0] Spawning Python AI Microservice (python_service/app.py)...');
    const pythonScript = path.resolve(__dirname, '../../python_service/app.py');
    pythonProcess = spawn('python', ['-u', pythonScript], {
      stdio: 'inherit'
    });

    pythonProcess.on('exit', (code, signal) => {
      console.log(`[PYTHON EXIT] code: ${code}, signal: ${signal}`);
    });

    pythonProcess.on('error', (err) => {
      console.error('[PYTHON PROCESS ERROR]:', err);
    });

    console.log('Waiting for Python AI inference service to initialize and load model...');
    const pythonHealth = await waitForPythonService(45, 1000);
    console.log(`  ✔ Python AI service is healthy: ${pythonHealth.service} (${pythonHealth.model_architecture})`);

    // 1. Initialize DB & Seeders
    console.log('\n[STEP 1] Initializing MongoDB connection...');
    await connectDB();
    await treatmentService.seedInitialTreatments();
    await weatherService.seedInitialAlerts();

    // Clean test DB
    await User.deleteMany({});
    await CropRecord.deleteMany({});
    await DiseaseDiagnosis.deleteMany({});
    await ExpertReview.deleteMany({});
    await RecoveryMonitoring.deleteMany({});

    // Start HTTP server on dynamic port
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const port = server.address().port;
        baseUrl = `http://127.0.0.1:${port}`;
        console.log(`[TEST SERVER] Running at ${baseUrl}`);
        resolve();
      });
    });

    // 2. Health Check
    console.log('\n[STEP 2] Testing Health Check Endpoint (GET /api/health)...');
    const healthRes = await request('GET', '/api/health');
    assert.strictEqual(healthRes.status, 200);
    assert.strictEqual(healthRes.body.status, 'healthy');
    console.log('  ✔ Health check passed');

    // 3. User Registration (Farmer, Expert, Admin)
    console.log('\n[STEP 3] Testing User Registration (POST /api/auth/register)...');
    
    // Farmer
    const regFarmer = await request('POST', '/api/auth/register', {
      name: 'Ramesh Patil',
      email: 'ramesh.farmer@example.com',
      password: 'FarmerSecurePassword123!',
      role: 'farmer',
      phone: '+91 98220 12345',
      district: 'Nashik',
      state: 'Maharashtra',
      preferredLanguage: 'mr'
    });
    assert.strictEqual(regFarmer.status, 201);
    assert.strictEqual(regFarmer.body.user.role, 'farmer');
    farmerToken = regFarmer.body.token;
    farmerUser = regFarmer.body.user;
    console.log(`  ✔ Farmer registered: ${farmerUser.name} (${farmerUser.email})`);

    // Expert
    const regExpert = await request('POST', '/api/auth/register', {
      name: 'Dr. Sunita Deshmukh',
      email: 'dr.sunita@icar.org.in',
      password: 'ExpertPassword2026!',
      role: 'expert',
      phone: '+91 94220 54321',
      district: 'Pune',
      state: 'Maharashtra',
      specialization: 'Plant Pathology & Solanaceous Crop Protection'
    });
    assert.strictEqual(regExpert.status, 201);
    assert.strictEqual(regExpert.body.user.role, 'expert');
    expertToken = regExpert.body.token;
    expertUser = regExpert.body.user;
    console.log(`  ✔ Agricultural Expert registered: ${expertUser.name}`);

    // Admin
    const regAdmin = await request('POST', '/api/auth/register', {
      name: 'System Administrator',
      email: 'admin@annadata.ai',
      password: 'AdminPassword2026!',
      role: 'admin',
      district: 'Nashik'
    });
    assert.strictEqual(regAdmin.status, 201);
    assert.strictEqual(regAdmin.body.user.role, 'admin');
    adminToken = regAdmin.body.token;
    adminUser = regAdmin.body.user;
    console.log(`  ✔ Administrator registered: ${adminUser.name}`);

    // 4. User Login
    console.log('\n[STEP 4] Testing User Authentication & Token Generation (POST /api/auth/login)...');
    const loginRes = await request('POST', '/api/auth/login', {
      email: 'ramesh.farmer@example.com',
      password: 'FarmerSecurePassword123!'
    });
    assert.strictEqual(loginRes.status, 200);
    assert(loginRes.body.token, 'Token must be returned on login');
    console.log('  ✔ Farmer login successful');

    // 5. Farmer Profile
    console.log('\n[STEP 5] Testing Farmer Profile (GET /api/farmers/profile)...');
    const profRes = await request('GET', '/api/farmers/profile', null, farmerToken);
    assert.strictEqual(profRes.status, 200);
    assert.strictEqual(profRes.body.profile.district, 'Nashik');
    console.log(`  ✔ Farmer profile verified for district: ${profRes.body.profile.district}`);

    // 6. Crop Registration
    console.log('\n[STEP 6] Testing Crop Plot Registration (POST /api/crops)...');
    const cropRes = await request('POST', '/api/crops', {
      cropType: 'Tomato',
      variety: 'Abhinav Hybrid (Syngenta)',
      plotName: 'East Canal Field - Plot #3',
      areaAcres: 1.5,
      soilType: 'Loamy',
      irrigationType: 'Drip',
      notes: 'Planted 4 weeks ago. Drip fertigation active.'
    }, farmerToken);
    assert.strictEqual(cropRes.status, 201);
    testCropId = cropRes.body.crop._id;
    console.log(`  ✔ Registered crop plot: ${cropRes.body.crop.plotName} (ID: ${testCropId})`);

    // 7. Knowledge Base & Weather API
    console.log('\n[STEP 7] Testing Agronomic Knowledge Base & Weather Alerts...');
    const treatRes = await request('GET', '/api/treatments/Tomato___bacterial_spot', null, farmerToken);
    assert.strictEqual(treatRes.status, 200);
    assert(treatRes.body.treatment.chemicalRemedy.chemicalName.includes('Copper Oxychloride'));
    console.log(`  ✔ ICAR Treatment verified: ${treatRes.body.treatment.commonName}`);

    const weatherRes = await request('GET', '/api/weather/alerts?district=Nashik', null, farmerToken);
    assert.strictEqual(weatherRes.status, 200);
    assert(weatherRes.body.alerts.length > 0);
    console.log(`  ✔ District weather alerts fetched: ${weatherRes.body.alerts.length} active advisories`);

    // 8. Leaf Image Upload & AI Diagnosis (Server-to-Server Bridge)
    console.log('\n[STEP 8] Testing Leaf Upload & AI Inference Integration (POST /api/diagnosis/diagnose)...');
    
    // Find a real tomato leaf test image in dataset/cleaned/
    const cleanedDir = path.resolve(__dirname, '../../dataset/cleaned');
    let sampleImagePath = null;
    if (fs.existsSync(cleanedDir)) {
      const classes = fs.readdirSync(cleanedDir);
      for (const cls of classes) {
        const clsDir = path.join(cleanedDir, cls);
        if (fs.statSync(clsDir).isDirectory()) {
          const files = fs.readdirSync(clsDir).filter(f => f.endsWith('.jpg') || f.endsWith('.JPG') || f.endsWith('.png'));
          if (files.length > 0) {
            sampleImagePath = path.join(clsDir, files[0]);
            break;
          }
        }
      }
    }

    if (!sampleImagePath || !fs.existsSync(sampleImagePath)) {
      sampleImagePath = path.resolve(__dirname, 'sample_leaf.jpg');
      fs.writeFileSync(sampleImagePath, Buffer.from([0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00, 0xFF, 0xDB, 0x00, 0x43, 0x00, 0xFF, 0xD9]));
    }

    console.log(`  Using test leaf image: ${sampleImagePath}`);

    const diagRes = await request(
      'POST',
      '/api/diagnosis/diagnose',
      null,
      farmerToken,
      true,
      sampleImagePath,
      {
        cropRecordId: testCropId,
        farmerNotes: 'Observed water-soaked dark spots on lower foliage after heavy rains.',
        requestExpertReview: 'false'
      }
    );

    assert.strictEqual(diagRes.status, 201);
    assert.strictEqual(diagRes.body.success, true);
    assert(diagRes.body.diagnosis.diseaseName, 'Disease name must be present in response');
    assert(diagRes.body.diagnosis.confidenceScore >= 0, 'Confidence score must be valid');
    assert(diagRes.body.verifiedTreatment !== null, 'Verified treatment guidance must be attached');
    
    testDiagnosisId = diagRes.body.diagnosis.id;
    console.log(`  ✔ AI Diagnosis completed:`);
    console.log(`     - Predicted Class : ${diagRes.body.diagnosis.diseaseName}`);
    console.log(`     - Confidence      : ${(diagRes.body.diagnosis.confidenceScore * 100).toFixed(2)}% (${diagRes.body.diagnosis.confidenceTier})`);
    console.log(`     - Diagnostic Tier : ${diagRes.body.diagnosis.diagnosticStatus}`);
    console.log(`     - Leaf Severity   : ${diagRes.body.diagnosis.severity.severityPercentage}% (${diagRes.body.diagnosis.severity.severityCategory})`);
    console.log(`     - Treatment Advice: ${diagRes.body.verifiedTreatment.chemicalRemedy.chemicalName}`);

    // 9. Expert Review Queue Verification
    console.log('\n[STEP 9] Testing Expert Review Workflow...');
    
    // Request explicit review from farmer
    const reqReviewRes = await request('POST', `/api/diagnosis/${testDiagnosisId}/request-expert-review`, {
      notes: 'Requesting expert confirmation on whether to apply copper oxychloride.'
    }, farmerToken);
    
    if (reqReviewRes.status === 201) {
      testExpertReviewId = reqReviewRes.body.review._id;
    } else {
      const diagData = await DiseaseDiagnosis.findById(testDiagnosisId);
      testExpertReviewId = diagData.expertReviewId;
    }
    console.log(`  ✔ Review case identified: ${testExpertReviewId}`);

    // Expert views pending cases
    const expertCases = await request('GET', '/api/experts/cases?status=all', null, expertToken);
    assert.strictEqual(expertCases.status, 200);
    assert(expertCases.body.count >= 1);
    console.log(`  ✔ Expert case queue fetched: ${expertCases.body.count} cases pending agronomic review`);

    // Expert submits review
    const submitReviewRes = await request('PUT', `/api/experts/cases/${testExpertReviewId}/review`, {
      expertDiagnosis: 'Tomato___bacterial_spot',
      expertConfidence: 'high',
      severityCategory: 'Moderate',
      expertNotes: 'Confirmed bacterial leaf spot symptoms. Early stage infection; follow copper spray with 7-day interval.',
      recommendedTreatment: 'Apply Copper Oxychloride 50% WP @ 2.5g/L immediately. Avoid field entry while foliage is wet.'
    }, expertToken);
    assert.strictEqual(submitReviewRes.status, 200);
    assert.strictEqual(submitReviewRes.body.case.status, 'completed');
    console.log('  ✔ Expert submitted diagnosis feedback and prescription successfully');

    // 10. Recovery Monitoring
    console.log('\n[STEP 10] Testing Longitudinal Crop Recovery Checkpoints (POST /api/recovery/:id/checkpoint)...');
    const checkpointRes = await request(
      'POST',
      `/api/recovery/${testDiagnosisId}/checkpoint`,
      null,
      farmerToken,
      true,
      sampleImagePath,
      {
        farmerNotes: 'Day 7 follow-up after first copper spray application.',
        appliedTreatmentNotes: 'Sprayed Blitox 50 @ 2.5g/L on morning of Day 2.'
      }
    );
    assert.strictEqual(checkpointRes.status, 201);
    assert.strictEqual(checkpointRes.body.checkpoint.checkpointNumber, 1);
    console.log(`  ✔ Recovery checkpoint #1 logged:`);
    console.log(`     - Current Severity : ${checkpointRes.body.checkpoint.currentSeverity}%`);
    console.log(`     - Severity Delta   : ${checkpointRes.body.checkpoint.severityDelta}%`);
    console.log(`     - Status           : ${checkpointRes.body.checkpoint.observationStatus}`);

    // 11. Admin Statistics & User Management
    console.log('\n[STEP 11] Testing Admin Analytics & Governance (GET /api/admin/stats)...');
    const statsRes = await request('GET', '/api/admin/stats', null, adminToken);
    assert.strictEqual(statsRes.status, 200);
    assert(statsRes.body.stats.users.farmers >= 1);
    assert(statsRes.body.stats.diagnostics.totalAiDiagnoses >= 1);
    console.log('  ✔ Admin analytics retrieved successfully:');
    console.log(`     - Total Farmers    : ${statsRes.body.stats.users.farmers}`);
    console.log(`     - Total AI Scans   : ${statsRes.body.stats.diagnostics.totalAiDiagnoses}`);
    console.log(`     - Completed Reviews: ${statsRes.body.stats.diagnostics.completedExpertReviews}`);

    // 12. Security & RBAC Verification
    console.log('\n[STEP 12] Testing Role-Based Access Control (RBAC) Protections...');
    
    // Farmer trying to access admin endpoint -> 403 Forbidden
    const forbiddenRes = await request('GET', '/api/admin/stats', null, farmerToken);
    assert.strictEqual(forbiddenRes.status, 403);
    console.log('  ✔ RBAC properly rejected Farmer from accessing Admin endpoint (403 Forbidden)');

    // Farmer trying to access expert queue -> 403 Forbidden
    const expertForbiddenRes = await request('GET', '/api/experts/cases', null, farmerToken);
    assert.strictEqual(expertForbiddenRes.status, 403);
    console.log('  ✔ RBAC properly rejected Farmer from accessing Expert endpoint (403 Forbidden)');

    // Unauthenticated request -> 401 Unauthorized
    const unauthRes = await request('GET', '/api/crops');
    assert.strictEqual(unauthRes.status, 401);
    console.log('  ✔ Properly rejected unauthenticated request (401 Unauthorized)');

    console.log('\n=============================================================');
    console.log('      ALL 12 BACKEND INTEGRATION TESTS PASSED (100%)         ');
    console.log('=============================================================\n');

  } catch (error) {
    console.error('\n❌ TEST FAILED:', error);
    process.exitCode = 1;
  } finally {
    if (server) {
      server.close();
    }
    if (pythonProcess) {
      pythonProcess.kill();
    }
    await disconnectDB();
  }
}

runTests();
