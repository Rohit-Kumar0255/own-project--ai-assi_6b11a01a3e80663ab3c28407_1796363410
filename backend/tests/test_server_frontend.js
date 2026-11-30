const assert = require('assert');
const app = require('../src/app');
const { connectDB, disconnectDB } = require('../src/config/db');
const treatmentService = require('../src/services/treatmentService');
const weatherService = require('../src/services/weatherService');

let server;
let baseUrl;

async function testFrontendServing() {
  console.log('Testing Express Frontend Static Serving & Chatbot API...\n');

  await connectDB();
  await treatmentService.seedInitialTreatments();
  await weatherService.seedInitialAlerts();

  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const port = server.address().port;
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });

  const pages = [
    '/',
    '/index.html',
    '/register.html',
    '/login.html',
    '/dashboard.html',
    '/upload.html',
    '/diagnosis.html',
    '/disease-details.html',
    '/treatment.html',
    '/recovery.html',
    '/chatbot.html',
    '/history.html',
    '/expert-review.html',
    '/admin-dashboard.html',
    '/expert-dashboard.html'
  ];

  for (const page of pages) {
    const res = await fetch(`${baseUrl}${page}`);
    assert.strictEqual(res.status, 200, `Page ${page} failed with status ${res.status}`);
    const text = await res.text();
    assert(text.includes('AnnadataAI'), `Page ${page} must contain brand title`);
    console.log(`  ✔ Served ${page.padEnd(24)} -> HTTP 200 OK (${text.length} bytes)`);
  }

  // Test Chatbot Endpoint
  console.log('\nTesting Chatbot API (POST /api/chatbot/ask)...');
  const chatRes = await fetch(`${baseUrl}/api/chatbot/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'How do I treat bacterial leaf spot?', district: 'Nashik' })
  });
  assert.strictEqual(chatRes.status, 200);
  const chatData = await chatRes.json();
  assert.strictEqual(chatData.success, true);
  assert(chatData.reply.includes('Bacterial Leaf Spot') || chatData.reply.includes('Copper Oxychloride'));
  console.log('  ✔ Chatbot API responded with verified agronomic guidance:');
  console.log('    ' + chatData.reply.split('\n')[0]);

  console.log('\n✔ All frontend pages and chatbot verified successfully!\n');

  server.close();
  await disconnectDB();
}

testFrontendServing().catch(err => {
  console.error('Test failed:', err);
  if (server) server.close();
  process.exit(1);
});
