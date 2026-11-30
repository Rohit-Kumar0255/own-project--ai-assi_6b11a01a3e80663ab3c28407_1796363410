/**
 * AnnadataAI - MongoDB Atlas Verification & Initialization Suite
 * Tests:
 * 1. Mongoose connection to MongoDB Atlas
 * 2. Database name verification (annadataai)
 * 3. Safe creation and synchronization of all 9 collections
 * 4. Index verification (unique email, unique diseaseName, compound recovery index)
 * 5. Idempotent seeding of 4 verified ICAR treatment records
 * 6. Test farmer registration, password hashing, and duplicate rejection
 * 7. Persistence verification across disconnect and reconnect cycles
 */

const mongoose = require('mongoose');
const assert = require('assert');
const path = require('path');

const env = require('../src/config/env');
const { connectDB, disconnectDB, maskMongoUri } = require('../src/config/db');
const treatmentService = require('../src/services/treatmentService');
const {
  User,
  CropRecord,
  DiseaseDiagnosis,
  TreatmentRecord,
  RecoveryMonitoring,
  ExpertReview,
  WeatherAlert,
  ChatMessage,
  Notification
} = require('../src/models');

const TEST_FARMER_EMAIL = 'atlas.validation.farmer@annadata.ai';

async function runAtlasVerification() {
  console.log('\n==================================================================');
  console.log('    AnnadataAI — MongoDB Atlas Verification & Initialization     ');
  console.log('==================================================================\n');

  try {
    // -------------------------------------------------------------------------
    // STEP 1: Connect to MongoDB Atlas
    // -------------------------------------------------------------------------
    console.log('[STEP 1] Testing Connection to MongoDB Atlas...');
    await connectDB();

    assert.strictEqual(mongoose.connection.readyState, 1, 'Mongoose must be in connected state (readyState=1)');
    console.log(`  ✔ Mongoose connection state: CONNECTED (readyState=1)`);
    console.log(`  ✔ Connected Cluster Host: ${mongoose.connection.host}`);

    // Confirm database name
    const dbName = mongoose.connection.name;
    console.log(`  ✔ Connected Database Name: ${dbName}`);
    assert.strictEqual(dbName, 'annadataai', `Expected database 'annadataai', but got '${dbName}'`);

    // -------------------------------------------------------------------------
    // STEP 2: Initialize & Sync Mongoose Models and Collections
    // -------------------------------------------------------------------------
    console.log('\n[STEP 2] Initializing All 9 Models & Synchronizing Indexes on Atlas...');
    const models = [
      { name: 'User', model: User, expectedColl: 'users' },
      { name: 'CropRecord', model: CropRecord, expectedColl: 'croprecords' },
      { name: 'DiseaseDiagnosis', model: DiseaseDiagnosis, expectedColl: 'diseasediagnoses' },
      { name: 'TreatmentRecord', model: TreatmentRecord, expectedColl: 'treatmentrecords' },
      { name: 'RecoveryMonitoring', model: RecoveryMonitoring, expectedColl: 'recoverymonitorings' },
      { name: 'ExpertReview', model: ExpertReview, expectedColl: 'expertreviews' },
      { name: 'WeatherAlert', model: WeatherAlert, expectedColl: 'weatheralerts' },
      { name: 'ChatMessage', model: ChatMessage, expectedColl: 'chatmessages' },
      { name: 'Notification', model: Notification, expectedColl: 'notifications' }
    ];

    for (const m of models) {
      // Create collection if it doesn't already exist
      await m.model.createCollection();
      // Ensure indexes defined in schema are built
      await m.model.init();
      const collName = m.model.collection.name;
      console.log(`  ✔ Initialized collection: '${collName}' for model ${m.name}`);
      assert.strictEqual(collName, m.expectedColl);
    }

    // List actual collections on Atlas
    const collectionsList = await mongoose.connection.db.listCollections().toArray();
    const actualCollectionNames = collectionsList.map(c => c.name);
    console.log(`  ✔ Atlas Collections Confirmed: [ ${actualCollectionNames.sort().join(', ')} ]`);

    // -------------------------------------------------------------------------
    // STEP 3: Verify Defined Indexes
    // -------------------------------------------------------------------------
    console.log('\n[STEP 3] Verifying Required Indexes on Atlas...');
    
    // 3A: User indexes
    const userIndexes = await User.collection.indexes();
    const hasUniqueEmail = userIndexes.some(idx => idx.key.email === 1 && idx.unique === true);
    assert.ok(hasUniqueEmail, 'users collection must have a unique index on email');
    console.log('  ✔ Verified: users collection has unique index on email: { email: 1 } (unique: true)');

    // 3B: TreatmentRecord indexes
    const treatmentIndexes = await TreatmentRecord.collection.indexes();
    const hasUniqueDisease = treatmentIndexes.some(idx => idx.key.diseaseName === 1 && idx.unique === true);
    assert.ok(hasUniqueDisease, 'treatmentrecords collection must have a unique index on diseaseName');
    console.log('  ✔ Verified: treatmentrecords collection has unique index: { diseaseName: 1 } (unique: true)');

    // 3C: CropRecord indexes
    const cropIndexes = await CropRecord.collection.indexes();
    const hasCropIndex = cropIndexes.some(idx => idx.key.farmerId === 1 && idx.key.status === 1);
    assert.ok(hasCropIndex, 'croprecords collection must have compound index: { farmerId: 1, status: 1 }');
    console.log('  ✔ Verified: croprecords has compound index: { farmerId: 1, status: 1 }');

    // 3D: RecoveryMonitoring indexes
    const recoveryIndexes = await RecoveryMonitoring.collection.indexes();
    const hasRecoveryCompound = recoveryIndexes.some(idx => idx.key.diagnosisId === 1 && idx.key.checkpointNumber === 1 && idx.unique === true);
    assert.ok(hasRecoveryCompound, 'recoverymonitorings must have unique compound index: { diagnosisId: 1, checkpointNumber: 1 }');
    console.log('  ✔ Verified: recoverymonitorings has unique compound index: { diagnosisId: 1, checkpointNumber: 1 }');

    // -------------------------------------------------------------------------
    // STEP 4: Idempotent Seeding of Verified ICAR Knowledge Base
    // -------------------------------------------------------------------------
    console.log('\n[STEP 4] Seeding Verified ICAR Agricultural Knowledge Base into Atlas...');
    
    // First seeding pass
    await treatmentService.seedInitialTreatments();
    const countAfterPass1 = await TreatmentRecord.countDocuments();
    console.log(`  ✔ First pass seeded. Total TreatmentRecord documents: ${countAfterPass1}`);
    assert.strictEqual(countAfterPass1, 4, 'Expected exactly 4 treatment records for the 4 supported tomato classes');

    // Second seeding pass (IDEMPOTENCY TEST)
    await treatmentService.seedInitialTreatments();
    const countAfterPass2 = await TreatmentRecord.countDocuments();
    console.log(`  ✔ Second pass executed (Idempotency Test). Total documents: ${countAfterPass2}`);
    assert.strictEqual(countAfterPass2, 4, 'Idempotency check passed: Running seed twice did NOT duplicate records');

    // Verify all 4 canonical classes and structured fields
    const expectedClasses = [
      'Tomato___healthy',
      'Tomato___early_blight',
      'Tomato___late_blight',
      'Tomato___bacterial_spot'
    ];

    for (const cname of expectedClasses) {
      const rec = await TreatmentRecord.findOne({ diseaseName: cname });
      assert.ok(rec, `Record for ${cname} must exist`);
      assert.ok(rec.commonName, 'Must have commonName');
      assert.ok(rec.symptoms && rec.symptoms.length > 0, 'Must have symptoms list');
      assert.ok(rec.organicRemedy && rec.organicRemedy.formulation, 'Must have organic formulation');
      assert.ok(rec.chemicalRemedy && rec.chemicalRemedy.chemicalName, 'Must have chemical recommendation');
      assert.ok(rec.icarReference, 'Must have ICAR reference');
      assert.ok(rec.sourceUrl, 'Must have sourceUrl');
      assert.ok(rec.verificationDate, 'Must have verificationDate');
      console.log(`  ✔ Class verified: [${cname}] -> ${rec.commonName} | Ref: ${rec.icarReference.substring(0, 45)}...`);
    }

    // -------------------------------------------------------------------------
    // STEP 5: Test Actual Registration & Authentication Flow
    // -------------------------------------------------------------------------
    console.log('\n[STEP 5] Testing Actual User Registration & Authentication on Atlas...');
    
    // Clean up test user if previously left over
    await User.deleteOne({ email: TEST_FARMER_EMAIL });

    // 5A: Register test farmer
    const testPassword = 'AtlasFarmerPassword2026!';
    const newFarmer = await User.create({
      name: 'Rameshwar Patil (Atlas Test)',
      email: TEST_FARMER_EMAIL,
      password: testPassword,
      role: 'farmer',
      district: 'Nashik',
      state: 'Maharashtra',
      preferredLanguage: 'hi'
    });

    assert.ok(newFarmer._id, 'Created user must have an ObjectId');
    assert.strictEqual(newFarmer.role, 'farmer');
    assert.strictEqual(newFarmer.email, TEST_FARMER_EMAIL);
    console.log(`  ✔ Farmer registered successfully: ID: ${newFarmer._id}, Name: ${newFarmer.name}`);

    // 5B: Verify password hashing
    const storedUser = await User.findById(newFarmer._id).select('+password');
    assert.notStrictEqual(storedUser.password, testPassword, 'Password must NOT be stored in plain text');
    assert.ok(storedUser.password.startsWith('$2a$') || storedUser.password.startsWith('$2b$'), 'Password must be bcrypt hashed');
    console.log('  ✔ Password hashing verified: Stored as secure bcrypt hash');

    // 5C: Test password comparison
    const isMatch = await storedUser.comparePassword(testPassword);
    assert.strictEqual(isMatch, true, 'comparePassword must return true for correct password');
    const isBadMatch = await storedUser.comparePassword('WrongPassword123');
    assert.strictEqual(isBadMatch, false, 'comparePassword must return false for incorrect password');
    console.log('  ✔ Password verification method tested and passed');

    // 5D: Test duplicate email rejection (Unique Index Enforcement)
    let duplicateRejected = false;
    try {
      await User.create({
        name: 'Impostor Farmer',
        email: TEST_FARMER_EMAIL,
        password: 'AnotherPassword123!',
        role: 'farmer'
      });
    } catch (dupErr) {
      duplicateRejected = (dupErr.code === 11000);
    }
    assert.ok(duplicateRejected, 'Atlas unique index must reject duplicate email with code 11000');
    console.log('  ✔ Duplicate email prevention verified: Duplicate registration safely blocked with code 11000');

    // -------------------------------------------------------------------------
    // STEP 6: Verify Persistence Across Connection Restart
    // -------------------------------------------------------------------------
    console.log('\n[STEP 6] Testing Data Persistence Across Database Restart Cycles...');
    
    // Disconnect
    await disconnectDB();
    console.log('  ✔ Disconnected from MongoDB Atlas');

    // Re-connect
    await connectDB();
    console.log('  ✔ Reconnected to MongoDB Atlas');

    // Verify test farmer still exists
    const persistedFarmer = await User.findOne({ email: TEST_FARMER_EMAIL });
    assert.ok(persistedFarmer, 'Farmer document must persist after database restart');
    assert.strictEqual(persistedFarmer.name, 'Rameshwar Patil (Atlas Test)');
    console.log(`  ✔ User persistence verified: Farmer document ${persistedFarmer._id} retrieved intact from Atlas`);

    // Verify treatments still exist
    const persistedTreatments = await TreatmentRecord.countDocuments();
    assert.strictEqual(persistedTreatments, 4, 'All 4 Treatment records must persist after restart');
    console.log(`  ✔ Knowledge base persistence verified: All 4 Treatment records intact in Atlas`);

    // Clean up test user safely
    await User.deleteOne({ email: TEST_FARMER_EMAIL });
    console.log(`  ✔ Cleaned up temporary validation user: ${TEST_FARMER_EMAIL}`);

    console.log('\n==================================================================');
    console.log('   🎉 ALL MONGODB ATLAS VERIFICATION & INITIALIZATION TESTS PASSED ');
    console.log('==================================================================\n');

  } catch (err) {
    console.error('\n❌ Atlas Verification Failed:', err);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

runAtlasVerification();
