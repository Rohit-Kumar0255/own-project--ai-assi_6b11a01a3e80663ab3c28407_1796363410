const fs = require('fs');
const path = require('path');
const assert = require('assert');

const frontendDir = path.resolve(__dirname, '../../frontend');

const REQUIRED_PAGES = [
  'index.html',
  'register.html',
  'login.html',
  'dashboard.html',
  'upload.html',
  'diagnosis.html',
  'disease-details.html',
  'treatment.html',
  'recovery.html',
  'chatbot.html',
  'history.html',
  'expert-review.html',
  'admin-dashboard.html',
  'expert-dashboard.html'
];

const REQUIRED_ASSETS = [
  'css/style.css',
  'css/responsive.css',
  'js/api.js',
  'js/auth.js',
  'js/ui.js'
];

console.log('====================================================');
console.log('   AnnadataAI - Frontend Page & Asset Verification   ');
console.log('====================================================\n');

let missingCount = 0;

// Verify assets
console.log('[ASSETS CHECK]');
REQUIRED_ASSETS.forEach(asset => {
  const fullPath = path.join(frontendDir, asset);
  if (fs.existsSync(fullPath)) {
    const size = fs.statSync(fullPath).size;
    console.log(`  ✔ Asset OK: ${asset} (${size} bytes)`);
  } else {
    console.error(`  ❌ Missing Asset: ${asset}`);
    missingCount++;
  }
});

// Verify 14 pages
console.log('\n[PAGES CHECK]');
REQUIRED_PAGES.forEach((page, idx) => {
  const fullPath = path.join(frontendDir, page);
  if (fs.existsSync(fullPath)) {
    const content = fs.readFileSync(fullPath, 'utf8');
    const size = fs.statSync(fullPath).size;
    assert(content.includes('css/style.css'), `${page} must include style.css`);
    assert(content.includes('js/api.js'), `${page} must include api.js`);
    console.log(`  ✔ Page ${String(idx + 1).padStart(2, '0')}: ${page} (${size} bytes)`);
  } else {
    console.error(`  ❌ Missing Page ${idx + 1}: ${page}`);
    missingCount++;
  }
});

console.log('\n----------------------------------------------------');
if (missingCount === 0) {
  console.log('  ALL 14 REQUIRED PAGES & ASSETS VERIFIED 100% OK!');
} else {
  console.error(`  FAILED: ${missingCount} items missing.`);
  process.exitCode = 1;
}
console.log('----------------------------------------------------\n');
