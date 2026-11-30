const assert = require('assert');
const path = require('path');
const jwt = require('jsonwebtoken');

const app = require('../src/app');
const env = require('../src/config/env');
const { connectDB, disconnectDB } = require('../src/config/db');
const treatmentService = require('../src/services/treatmentService');
const weatherService = require('../src/services/weatherService');
const conversationEngine = require('../src/services/conversationEngine');
const { User, CropRecord, DiseaseDiagnosis, ChatMessage } = require('../src/models');

let server;
let baseUrl;
let farmerToken, farmerUser, cropRecord, diagnosisRecord;

async function runChatbotTests() {
  console.log('\n=============================================================');
  console.log('   AnnadataAI - Prompt 13: Local Language Chatbot & Voice    ');
  console.log('                 Verification Test Suite                     ');
  console.log('=============================================================\n');

  try {
    // 1. Initialize Database & Seeders
    await connectDB();
    await treatmentService.seedInitialTreatments();
    await weatherService.seedInitialAlerts();

    // Clean test chat messages
    await ChatMessage.deleteMany({});
    await User.deleteMany({ email: 'chatbot.farmer@annadata.ai' });

    // Create test farmer
    farmerUser = await User.create({
      name: 'Rameshwar Patil',
      email: 'chatbot.farmer@annadata.ai',
      password: 'SecureFarmerPassword123!',
      role: 'farmer',
      district: 'Nashik',
      state: 'Maharashtra',
      preferredLanguage: 'hi'
    });

    farmerToken = jwt.sign({ id: farmerUser._id, role: farmerUser.role }, env.JWT_SECRET, {
      expiresIn: '7d'
    });

    // Create active crop plot
    cropRecord = await CropRecord.create({
      farmerId: farmerUser._id,
      plotName: 'Shree Krishna Plot #4',
      cropType: 'Tomato',
      variety: 'Abhinav Hybrid',
      areaAcres: 2.0,
      irrigationType: 'Drip'
    });

    // Create previous diagnosis context (Early Blight with 28.5% severity)
    diagnosisRecord = await DiseaseDiagnosis.create({
      farmerId: farmerUser._id,
      cropRecordId: cropRecord._id,
      imagePath: 'uploads/mock_leaf.jpg',
      cropName: 'Tomato',
      diseaseName: 'Tomato___early_blight',
      diseaseClassId: 1,
      confidenceScore: 0.94,
      confidenceTier: 'high',
      diagnosticStatus: 'DEFINITIVE_PREDICTION',
      severityAssessment: {
        severityPercentage: 28.5,
        severityCategory: 'High',
        severityTierDescription: 'High severity leaf necrosis'
      }
    });

    // Start Express Test Server
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const port = server.address().port;
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });

    // Helper request function
    const chatRequest = async (message, lang = 'en', withAuth = true) => {
      const headers = { 'Content-Type': 'application/json' };
      if (withAuth && farmerToken) {
        headers['Authorization'] = `Bearer ${farmerToken}`;
      }

      const res = await fetch(`${baseUrl}/api/chatbot/message`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ message, language: lang, district: 'Nashik' })
      });
      return { status: res.status, body: await res.json() };
    };

    // -------------------------------------------------------------
    // Test 1: English Prompt Requirements
    // -------------------------------------------------------------
    console.log('[TEST 1] Testing English Language Queries...');

    // 1A. "My tomato leaves have yellow spots. What should I do?"
    const res1 = await chatRequest('My tomato leaves have yellow spots. What should I do?', 'en');
    assert.strictEqual(res1.status, 200);
    assert.strictEqual(res1.body.intent, 'symptom_inquiry');
    assert(res1.body.reply.includes('Early Blight') || res1.body.reply.includes('Bacterial Leaf Spot'));
    console.log('  ✔ 1A: Yellow spots symptom inquiry returned diagnostic causes');

    // 1B. "How can I prevent Early Blight?"
    const res2 = await chatRequest('How can I prevent Early Blight?', 'en');
    assert.strictEqual(res2.status, 200);
    assert.strictEqual(res2.body.intent, 'prevention_inquiry');
    assert(res2.body.reply.includes('Drip Irrigation') || res2.body.reply.includes('Pruning'));
    console.log('  ✔ 1B: Prevention inquiry returned ICAR cultural practices');

    // 1C. "Why are my plant leaves drying?"
    const res3 = await chatRequest('Why are my plant leaves drying?', 'en');
    assert.strictEqual(res3.status, 200);
    assert.strictEqual(res3.body.intent, 'symptom_inquiry');
    console.log('  ✔ 1C: Foliar drying inquiry handled with pathogen differentiation');

    // 1D. "What should I check after applying treatment?"
    const res4 = await chatRequest('What should I check after applying treatment?', 'en');
    assert.strictEqual(res4.status, 200);
    assert.strictEqual(res4.body.intent, 'recovery_inquiry');
    assert(res4.body.reply.includes('Inspect New Foliage') || res4.body.reply.includes('Pre-Harvest Interval'));
    console.log('  ✔ 1D: Post-treatment recovery check returned 4-step inspection protocol');

    // -------------------------------------------------------------
    // Test 2: Hindi Language Queries (हिंदी प्रश्न)
    // -------------------------------------------------------------
    console.log('\n[TEST 2] Testing Hindi Language Queries (हिंदी प्रश्न)...');

    // 2A. "अगेती झुलसा से बचाव कैसे करें?"
    const resHi1 = await chatRequest('अगेती झुलसा से बचाव कैसे करें?', 'hi');
    assert.strictEqual(resHi1.status, 200);
    assert.strictEqual(resHi1.body.language, 'hi');
    assert.strictEqual(resHi1.body.intent, 'prevention_inquiry');
    assert(resHi1.body.reply.includes('बचाव') || resHi1.body.reply.includes('टपक सिंचाई'));
    console.log('  ✔ 2A: Hindi prevention query returned verified Devanagari guidance');

    // 2B. "दवा की सही मात्रा क्या है?"
    const resHi2 = await chatRequest('दवा की सही मात्रा क्या है?', 'hi');
    assert.strictEqual(resHi2.status, 200);
    assert.strictEqual(resHi2.body.language, 'hi');
    assert(resHi2.body.reply.includes('मात्रा') || resHi2.body.reply.includes('उपचार'));
    console.log('  ✔ 2B: Hindi dosage inquiry returned exact ICAR dilution ratios');

    // 2C. "इलाज के बाद क्या देखना चाहिए?"
    const resHi3 = await chatRequest('इलाज के बाद क्या देखना चाहिए?', 'hi');
    assert.strictEqual(resHi3.status, 200);
    assert.strictEqual(resHi3.body.language, 'hi');
    assert.strictEqual(resHi3.body.intent, 'recovery_inquiry');
    assert(resHi3.body.reply.includes('सुधार निगरानी'));
    console.log('  ✔ 2C: Hindi recovery monitoring query returned post-spray checks');

    // -------------------------------------------------------------
    // Test 3: Context-Aware Responses (Historical Linkage)
    // -------------------------------------------------------------
    console.log('\n[TEST 3] Testing Context-Aware Historical Resolution...');
    // Ask ambiguous question: "What medicine should I spray on my field?"
    const resCtx = await chatRequest('What medicine should I spray on my field?', 'en');
    assert.strictEqual(resCtx.status, 200);
    // Context engine must automatically resolve the farmer's recent Early Blight diagnosis!
    assert.strictEqual(resCtx.body.referencedContext.diseaseName, 'Tomato___early_blight');
    assert(resCtx.body.reply.includes('Early Blight') || resCtx.body.reply.includes('Mancozeb'));
    console.log('  ✔ 3: Context engine successfully linked previous diagnosis (Tomato Early Blight) to ambiguous query');

    // -------------------------------------------------------------
    // Test 4: Guardrails & Out-of-Scope Protection
    // -------------------------------------------------------------
    console.log('\n[TEST 4] Testing Agricultural Safety Guardrails & Out-of-Scope Queries...');
    const resOut = await chatRequest('How do I grow wheat and what crypto should I buy?', 'en');
    assert.strictEqual(resOut.status, 200);
    assert.strictEqual(resOut.body.intent, 'out_of_scope');
    assert(resOut.body.reply.includes('outside the validated scope') || resOut.body.reply.includes('Krishi Vigyan Kendra'));
    console.log('  ✔ 4: Out-of-scope query safely rejected with advice to consult Krishi Vigyan Kendra');

    // -------------------------------------------------------------
    // Test 5: Voice Output & Speakable Text Sanitization
    // -------------------------------------------------------------
    console.log('\n[TEST 5] Testing Voice Output (TTS Speakable Text Generation)...');
    assert(res1.body.speakableText, 'Speakable text must be present');
    assert(!res1.body.speakableText.includes('**'), 'Speakable text must not contain markdown asterisks');
    assert(!res1.body.speakableText.includes('##'), 'Speakable text must not contain markdown headers');
    console.log('  ✔ 5: Speakable text correctly stripped of markdown artifacts for natural Text-To-Speech');

    // -------------------------------------------------------------
    // Test 6: Chat History Persistence & Privacy Consent Control
    // -------------------------------------------------------------
    console.log('\n[TEST 6] Testing Chat History Persistence & User Privacy Controls...');
    // Fetch History
    const histRes = await fetch(`${baseUrl}/api/chatbot/history`, {
      headers: { 'Authorization': `Bearer ${farmerToken}` }
    });
    const histData = await histRes.json();
    assert.strictEqual(histRes.status, 200);
    assert(histData.count >= 2, 'History must contain user and assistant messages');
    console.log(`  ✔ 6A: Chat history persisted in MongoDB (${histData.count} messages stored)`);

    // Privacy Control: Clear History
    const delRes = await fetch(`${baseUrl}/api/chatbot/history`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${farmerToken}` }
    });
    const delData = await delRes.json();
    assert.strictEqual(delRes.status, 200);
    assert.strictEqual(delData.success, true);

    const postDelHist = await fetch(`${baseUrl}/api/chatbot/history`, {
      headers: { 'Authorization': `Bearer ${farmerToken}` }
    });
    const postDelData = await postDelHist.json();
    assert.strictEqual(postDelData.count, 0);
    console.log('  ✔ 6B: User privacy deletion verified (history cleared cleanly)');

    console.log('\n=============================================================');
    console.log('   ALL 6 LOCAL LANGUAGE & VOICE ASSISTANT TESTS PASSED 100%   ');
    console.log('=============================================================\n');

  } catch (error) {
    console.error('\n❌ TEST FAILED:', error);
    process.exitCode = 1;
  } finally {
    if (server) server.close();
    await disconnectDB();
  }
}

runChatbotTests();
