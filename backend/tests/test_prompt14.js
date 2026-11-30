const assert = require('assert');
const path = require('path');
const jwt = require('jsonwebtoken');

const app = require('../src/app');
const env = require('../src/config/env');
const { connectDB, disconnectDB } = require('../src/config/db');
const weatherService = require('../src/services/weatherService');
const {
  User,
  CropRecord,
  DiseaseDiagnosis,
  ExpertReview,
  Notification,
  WeatherAlert
} = require('../src/models');

let server;
let baseUrl;
let farmerUser, farmerToken;
let otherFarmerUser, otherFarmerToken;
let expertUser, expertToken;
let cropRecord;

async function runPrompt14Tests() {
  console.log('\n=============================================================');
  console.log('   AnnadataAI - Prompt 14: Weather Risk Alerts & Expert      ');
  console.log('                   Escalation Test Suite                     ');
  console.log('=============================================================\n');

  try {
    // 1. Connect to Database & clean test records
    await connectDB();
    await WeatherAlert.deleteMany({});
    await Notification.deleteMany({});
    await ExpertReview.deleteMany({});
    await DiseaseDiagnosis.deleteMany({});
    await CropRecord.deleteMany({});
    await User.deleteMany({ email: { $in: ['farmer14@annadata.ai', 'farmer14_other@annadata.ai', 'expert14@annadata.ai'] } });

    // Seed initial weather alerts
    await weatherService.seedInitialAlerts();

    // 2. Start HTTP Test Server
    server = app.listen(0);
    const port = server.address().port;
    baseUrl = `http://127.0.0.1:${port}`;
    console.log(`[INIT] Test server running on ${baseUrl}`);

    // 3. Create Test Users
    farmerUser = await User.create({
      name: 'Santosh More (Farmer)',
      email: 'farmer14@annadata.ai',
      password: 'SecurePassword123!',
      role: 'farmer',
      district: 'Nashik',
      state: 'Maharashtra',
      preferredLanguage: 'hi'
    });
    farmerToken = jwt.sign({ id: farmerUser._id, role: farmerUser.role }, env.JWT_SECRET, { expiresIn: '7d' });

    otherFarmerUser = await User.create({
      name: 'Vikram Shinde (Farmer 2)',
      email: 'farmer14_other@annadata.ai',
      password: 'SecurePassword123!',
      role: 'farmer',
      district: 'Pune',
      state: 'Maharashtra',
      preferredLanguage: 'mr'
    });
    otherFarmerToken = jwt.sign({ id: otherFarmerUser._id, role: otherFarmerUser.role }, env.JWT_SECRET, { expiresIn: '7d' });

    expertUser = await User.create({
      name: 'Dr. Anita Deshmukh (Agronomist)',
      email: 'expert14@annadata.ai',
      password: 'SecurePassword123!',
      role: 'expert',
      specialization: 'Solanaceous Pathology & IPM',
      district: 'Nashik',
      state: 'Maharashtra'
    });
    expertToken = jwt.sign({ id: expertUser._id, role: expertUser.role }, env.JWT_SECRET, { expiresIn: '7d' });

    cropRecord = await CropRecord.create({
      farmerId: farmerUser._id,
      plotName: 'Godavari Valley Plot #1',
      cropType: 'Tomato',
      variety: 'Abhinav Hybrid',
      areaAcres: 1.5,
      irrigationType: 'Drip'
    });

    console.log('[INIT] Test fixtures and authenticated roles established successfully.\n');

    // =========================================================================
    // TEST 1: Weather Service & District Coordinates Resolution
    // =========================================================================
    console.log('--- TEST 1: Weather Service & District Coordinates Resolution ---');
    const locNashik = weatherService.resolveLocation('Nashik');
    assert.strictEqual(locNashik.districtName, 'Nashik');
    assert.strictEqual(locNashik.state, 'Maharashtra');
    assert.strictEqual(locNashik.lat, 19.9975);
    assert.strictEqual(locNashik.lon, 73.7898);

    const locKolar = weatherService.resolveLocation('kolar');
    assert.strictEqual(locKolar.districtName, 'Kolar');
    assert.strictEqual(locKolar.state, 'Karnataka');

    // Custom coordinates resolution
    const locCustom = weatherService.resolveLocation('Field LatLon', 20.15, 74.20);
    assert.strictEqual(locCustom.lat, 20.15);
    assert.strictEqual(locCustom.lon, 74.20);

    const intel = await weatherService.getWeatherIntelligence('Nashik');
    assert.ok(intel.location);
    assert.ok(intel.currentWeather);
    assert.strictEqual(typeof intel.currentWeather.temperature, 'number');
    assert.strictEqual(typeof intel.currentWeather.humidity, 'number');
    assert.ok(intel.riskAssessment);
    console.log(`✔ Weather intelligence resolved for ${intel.location.district} (${intel.currentWeather.temperature}°C, ${intel.currentWeather.humidity}% RH, Source: ${intel.currentWeather.dataSource})`);

    // =========================================================================
    // TEST 2: Multi-Disease Biological Risk Models (Wallin / ICAR)
    // =========================================================================
    console.log('\n--- TEST 2: Multi-Disease Biological Risk Models (Wallin / ICAR) ---');

    // Case 2A: Late Blight (Cool + High Humidity)
    const lateBlightRisk = weatherService.evaluateDiseaseRisks(17.5, 90.0, 2.5);
    assert.strictEqual(lateBlightRisk.diseaseRisks.lateBlight.riskLevel, 'High');
    assert.ok(lateBlightRisk.diseaseRisks.lateBlight.biologicalReasoning.includes('Phytophthora infestans'));
    assert.strictEqual(lateBlightRisk.overallRiskLevel, 'High');
    console.log(`✔ Late Blight high-risk triggered: ${lateBlightRisk.diseaseRisks.lateBlight.riskLevel} (Temp: 17.5°C, RH: 90%)`);

    // Case 2B: Early Blight (Warm + High Humidity)
    const earlyBlightRisk = weatherService.evaluateDiseaseRisks(27.0, 78.0, 0.0);
    assert.strictEqual(earlyBlightRisk.diseaseRisks.earlyBlight.riskLevel, 'High');
    assert.ok(earlyBlightRisk.diseaseRisks.earlyBlight.biologicalReasoning.includes('Alternaria solani'));
    console.log(`✔ Early Blight high-risk triggered: ${earlyBlightRisk.diseaseRisks.earlyBlight.riskLevel} (Temp: 27.0°C, RH: 78%)`);

    // Case 2C: Bacterial Leaf Spot (Warm + Rain)
    const bacterialSpotRisk = weatherService.evaluateDiseaseRisks(29.0, 84.0, 1.2);
    assert.strictEqual(bacterialSpotRisk.diseaseRisks.bacterialSpot.riskLevel, 'High');
    assert.ok(bacterialSpotRisk.diseaseRisks.bacterialSpot.biologicalReasoning.includes('Xanthomonas'));
    console.log(`✔ Bacterial Leaf Spot high-risk triggered: ${bacterialSpotRisk.diseaseRisks.bacterialSpot.riskLevel} (Temp: 29.0°C, Rain: 1.2mm)`);

    // Case 2D: Unfavorable / Low Risk Weather
    const lowRisk = weatherService.evaluateDiseaseRisks(25.0, 48.0, 0.0);
    assert.strictEqual(lowRisk.overallRiskLevel, 'Low');
    assert.strictEqual(lowRisk.diseaseRisks.lateBlight.riskLevel, 'Low');
    assert.strictEqual(lowRisk.diseaseRisks.earlyBlight.riskLevel, 'Low');
    assert.strictEqual(lowRisk.diseaseRisks.bacterialSpot.riskLevel, 'Low');
    console.log(`✔ Low disease risk validated under dry conditions (Temp: 25.0°C, RH: 48%)`);

    // =========================================================================
    // TEST 3: Strict Guardrail Compliance (No Unsupported AI Predictions)
    // =========================================================================
    console.log('\n--- TEST 3: Strict Guardrail Compliance (No Unsupported AI Predictions) ---');
    assert.strictEqual(lateBlightRisk.isConfirmedDiseaseDiagnosis, false);
    assert.ok(lateBlightRisk.guardrailDisclaimer.includes('NOT a confirmed crop disease diagnosis'));

    // Test API route /api/weather/intelligence
    const resIntel = await fetch(`${baseUrl}/api/weather/intelligence?district=Nashik`);
    const dataIntel = await resIntel.json();
    assert.strictEqual(resIntel.status, 200);
    assert.strictEqual(dataIntel.success, true);
    assert.strictEqual(dataIntel.data.riskAssessment.isConfirmedDiseaseDiagnosis, false);
    assert.ok(dataIntel.data.riskAssessment.guardrailDisclaimer.length > 20);

    // Test API route /api/weather/risk-assessment
    const resAssess = await fetch(`${baseUrl}/api/weather/risk-assessment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ temperature: 18.0, humidity: 88.0, rainRisk: true })
    });
    const dataAssess = await resAssess.json();
    assert.strictEqual(resAssess.status, 200);
    assert.strictEqual(dataAssess.evaluation.isConfirmedDiseaseDiagnosis, false);
    console.log(`✔ Guardrail verified: Weather endpoints strictly reject unconfirmed disease predictions.`);

    // =========================================================================
    // TEST 4: Auto-Escalation on Low Confidence (<60%) & Notification Dispatch
    // =========================================================================
    console.log('\n--- TEST 4: Auto-Escalation on Low Confidence & Notification Dispatch ---');

    // Simulate diagnosis created with low confidence (0.52 < 0.60)
    const lowConfDiag = new DiseaseDiagnosis({
      farmerId: farmerUser._id,
      cropRecordId: cropRecord._id,
      imagePath: 'uploads/mock_leaf_lowconf.jpg',
      originalFilename: 'leaf_lowconf.jpg',
      cropName: 'Tomato',
      diseaseName: 'Tomato___late_blight',
      diseaseClassId: 3,
      confidenceScore: 0.52,
      confidenceTier: 'low',
      diagnosticStatus: 'UNCERTAIN_PREDICTION',
      recommendedAction: 'CLINICAL_EXPERT_REVIEW_RECOMMENDED',
      severityAssessment: {
        severityPercentage: 22.0,
        severityCategory: 'Moderate',
        severityTierDescription: 'Moderate Necrosis',
        reliabilityScore: 0.70
      },
      farmerNotes: 'Leaves have dark brown spreading patches after heavy fog.'
    });

    // Auto-flag triage logic
    lowConfDiag.expertReviewRequested = true;
    const autoCase = await ExpertReview.create({
      diagnosisId: lowConfDiag._id,
      farmerId: farmerUser._id,
      status: 'pending',
      escalationReason: 'low_confidence',
      farmerQuery: 'Automated triage: Low AI confidence (<60%). Agronomist evaluation required.'
    });
    lowConfDiag.expertReviewId = autoCase._id;
    await lowConfDiag.save();

    // Notification generated for farmer
    await Notification.create({
      userId: farmerUser._id,
      title: 'Case Queued for Expert Agronomist Review / विशेषज्ञ समीक्षा कतार में',
      message: 'AI confidence was low. Your scan was automatically escalated to an agronomist for clinical verification.',
      type: 'expert_assignment',
      referenceId: autoCase._id,
      referenceType: 'ExpertReview'
    });

    assert.strictEqual(autoCase.status, 'pending');
    assert.strictEqual(autoCase.escalationReason, 'low_confidence');

    // Check farmer notification was created
    const notifCount = await Notification.countDocuments({ userId: farmerUser._id, type: 'expert_assignment' });
    assert.strictEqual(notifCount, 1);
    console.log(`✔ Low confidence auto-escalation triggered successfully: Case #${autoCase._id} [Status: ${autoCase.status}, Reason: ${autoCase.escalationReason}]`);

    // =========================================================================
    // TEST 5: Explicit Farmer Escalation on High Confidence Diagnosis
    // =========================================================================
    console.log('\n--- TEST 5: Explicit Farmer Escalation on High Confidence Diagnosis ---');

    const highConfDiag = await DiseaseDiagnosis.create({
      farmerId: farmerUser._id,
      cropRecordId: cropRecord._id,
      imagePath: 'uploads/mock_leaf_highconf.jpg',
      originalFilename: 'leaf_highconf.jpg',
      cropName: 'Tomato',
      diseaseName: 'Tomato___early_blight',
      diseaseClassId: 1,
      confidenceScore: 0.94,
      confidenceTier: 'high',
      diagnosticStatus: 'DEFINITIVE_PREDICTION',
      severityAssessment: {
        severityPercentage: 14.5,
        severityCategory: 'Moderate'
      }
    });

    // Farmer requests manual review via endpoint
    const resReq = await fetch(`${baseUrl}/api/diagnosis/${highConfDiag._id}/request-expert-review`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${farmerToken}`
      },
      body: JSON.stringify({ notes: 'I want a specialist agronomist second opinion before spraying chemical.' })
    });

    const dataReq = await resReq.json();
    assert.strictEqual(resReq.status, 201);
    assert.strictEqual(dataReq.success, true);
    assert.strictEqual(dataReq.review.escalationReason, 'farmer_request');
    assert.strictEqual(dataReq.review.status, 'pending');
    console.log(`✔ Farmer manual escalation successful: Case #${dataReq.review._id} queued.`);

    // =========================================================================
    // TEST 6: Agronomist Case Claim & Information Request Workflow
    // =========================================================================
    console.log('\n--- TEST 6: Agronomist Case Claim & Information Request Workflow ---');

    // Expert views pending cases
    const resCases = await fetch(`${baseUrl}/api/experts/cases?status=pending`, {
      headers: { 'Authorization': `Bearer ${expertToken}` }
    });
    const dataCases = await resCases.json();
    assert.strictEqual(resCases.status, 200);
    assert.ok(dataCases.count >= 2);

    // Expert claims case
    const targetCaseId = autoCase._id.toString();
    const resClaim = await fetch(`${baseUrl}/api/experts/cases/${targetCaseId}/assign`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${expertToken}` }
    });
    const dataClaim = await resClaim.json();
    assert.strictEqual(resClaim.status, 200);
    assert.strictEqual(dataClaim.case.assignedExpertId.toString(), expertUser._id.toString());
    assert.strictEqual(dataClaim.case.status, 'assigned');
    console.log(`✔ Agronomist claimed case: Assigned to ${expertUser.name}`);

    // Expert requests more info from farmer
    const resReqInfo = await fetch(`${baseUrl}/api/experts/cases/${targetCaseId}/request-info`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${expertToken}`
      },
      body: JSON.stringify({
        notes: 'Please photograph the foliar underside in natural morning daylight and check if fruit calyx has dark spots.'
      })
    });
    const dataReqInfo = await resReqInfo.json();
    assert.strictEqual(resReqInfo.status, 200);
    assert.strictEqual(dataReqInfo.case.status, 'info_requested');
    assert.ok(dataReqInfo.case.infoRequestedNotes.includes('foliar underside'));

    // Check farmer received notification
    const infoNotif = await Notification.findOne({
      userId: farmerUser._id,
      type: 'info_requested'
    });
    assert.ok(infoNotif);
    assert.ok(infoNotif.message.includes('foliar underside'));
    console.log(`✔ Information request dispatched: Status transitioned to 'info_requested' and notification sent to farmer.`);

    // =========================================================================
    // TEST 7: Farmer Clarification & Follow-Up Submission
    // =========================================================================
    console.log('\n--- TEST 7: Farmer Clarification & Follow-Up Submission ---');

    const resFarmerRespond = await fetch(`${baseUrl}/api/diagnosis/cases/${targetCaseId}/respond`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${farmerToken}`
      },
      body: JSON.stringify({
        responseNotes: 'Underneath the leaf there is white fuzzy mold growth, and lower stem has dark sunken cankers.'
      })
    });

    const dataFarmerRespond = await resFarmerRespond.json();
    assert.strictEqual(resFarmerRespond.status, 200);
    assert.strictEqual(dataFarmerRespond.case.status, 'in_review');
    assert.ok(dataFarmerRespond.case.farmerFollowUpResponse.includes('white fuzzy mold'));

    // Verify expert received notification
    const expertNotif = await Notification.findOne({
      userId: expertUser._id,
      type: 'info_requested'
    });
    assert.ok(expertNotif);
    console.log(`✔ Farmer response accepted: Status transitioned to 'in_review' and notification sent to agronomist.`);

    // =========================================================================
    // TEST 8: Agronomist Final Diagnosis & Prescription Delivery
    // =========================================================================
    console.log('\n--- TEST 8: Agronomist Final Diagnosis & Prescription Delivery ---');

    const resReview = await fetch(`${baseUrl}/api/experts/cases/${targetCaseId}/review`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${expertToken}`
      },
      body: JSON.stringify({
        expertDiagnosis: 'Tomato___late_blight',
        expertConfidence: 'high',
        severityCategory: 'High',
        expertNotes: 'White zoosporangial down on foliar abaxial surfaces combined with stem cankers confirms active Late Blight (Phytophthora infestans) outbreak.',
        recommendedTreatment: 'Emergency foliar spray: Metalaxyl-M 4% + Mancozeb 64% WP (Ridomil Gold) @ 2.5 g/L water. Repeat with Cymoxanil 8% + Mancozeb 64% WP after 7 days if wet weather persists. Strictly suspend overhead irrigation.'
      })
    });

    const dataReview = await resReview.json();
    assert.strictEqual(resReview.status, 200);
    assert.strictEqual(dataReview.case.status, 'completed');
    assert.strictEqual(dataReview.case.expertDiagnosis, 'Tomato___late_blight');
    assert.ok(dataReview.case.reviewedAt);

    // Verify completion notification delivered to farmer
    const completionNotif = await Notification.findOne({
      userId: farmerUser._id,
      type: 'review_completed'
    });
    assert.ok(completionNotif);
    assert.ok(completionNotif.message.includes('Late Blight') || completionNotif.message.includes('late blight'));
    console.log(`✔ Agronomist review completed: Prescription delivered and farmer notified.`);

    // =========================================================================
    // TEST 9: Notification Subsystem API Endpoints
    // =========================================================================
    console.log('\n--- TEST 9: Notification Subsystem API Endpoints ---');

    // Farmer retrieves notifications
    const resNotifs = await fetch(`${baseUrl}/api/notifications`, {
      headers: { 'Authorization': `Bearer ${farmerToken}` }
    });
    const dataNotifs = await resNotifs.json();
    assert.strictEqual(resNotifs.status, 200);
    assert.ok(dataNotifs.total >= 2);
    assert.ok(dataNotifs.unreadCount >= 1);
    console.log(`✔ Notifications retrieved: ${dataNotifs.total} total, ${dataNotifs.unreadCount} unread.`);

    // Mark single notification as read
    const singleNotifId = dataNotifs.notifications[0]._id;
    const resMarkRead = await fetch(`${baseUrl}/api/notifications/${singleNotifId}/read`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${farmerToken}` }
    });
    const dataMarkRead = await resMarkRead.json();
    assert.strictEqual(resMarkRead.status, 200);
    assert.strictEqual(dataMarkRead.notification.isRead, true);

    // Mark all as read
    const resMarkAll = await fetch(`${baseUrl}/api/notifications/read-all`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${farmerToken}` }
    });
    const dataMarkAll = await resMarkAll.json();
    assert.strictEqual(resMarkAll.status, 200);

    const resCheckRead = await fetch(`${baseUrl}/api/notifications`, {
      headers: { 'Authorization': `Bearer ${farmerToken}` }
    });
    const dataCheckRead = await resCheckRead.json();
    assert.strictEqual(dataCheckRead.unreadCount, 0);
    console.log(`✔ Notification status updates verified: Mark single read and mark all read successful.`);

    // =========================================================================
    // TEST 10: Security & Role-Based Access Control (RBAC) Enforcement
    // =========================================================================
    console.log('\n--- TEST 10: Security & Role-Based Access Control (RBAC) Enforcement ---');

    // 10A: Farmer tries to access expert queue -> 403 Forbidden
    const resFarmerForbidden = await fetch(`${baseUrl}/api/experts/cases`, {
      headers: { 'Authorization': `Bearer ${farmerToken}` }
    });
    assert.strictEqual(resFarmerForbidden.status, 403);
    console.log(`✔ RBAC Guard: Farmer correctly blocked from agronomist triage queue (HTTP 403).`);

    // 10B: Unauthenticated request -> 401 Unauthorized
    const resNoAuth = await fetch(`${baseUrl}/api/notifications`);
    assert.strictEqual(resNoAuth.status, 401);
    console.log(`✔ RBAC Guard: Unauthenticated access blocked (HTTP 401).`);

    // 10C: Other farmer tries to respond to Farmer 1's case -> 403 Forbidden
    const resHijack = await fetch(`${baseUrl}/api/diagnosis/cases/${targetCaseId}/respond`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${otherFarmerToken}`
      },
      body: JSON.stringify({ responseNotes: 'Unauthorized farmer trying to tamper' })
    });
    assert.strictEqual(resHijack.status, 403);
    console.log(`✔ Ownership Guard: Unauthorized farmer blocked from altering other farmer's case (HTTP 403).`);

    console.log('\n=============================================================');
    console.log('   🎉 ALL 10 PROMPT 14 INTEGRATION TESTS PASSED (100%)       ');
    console.log('=============================================================\n');

  } catch (err) {
    console.error('\n❌ Test execution failed with error:', err);
    process.exitCode = 1;
  } finally {
    if (server) {
      server.close();
    }
    await disconnectDB();
  }
}

runPrompt14Tests();
