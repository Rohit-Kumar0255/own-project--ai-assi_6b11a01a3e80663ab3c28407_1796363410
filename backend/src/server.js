const app = require('./app');
const env = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');
const treatmentService = require('./services/treatmentService');
const weatherService = require('./services/weatherService');
const aiService = require('./services/aiService');

const startServer = async () => {
  try {
    console.log('====================================================');
    console.log('       AnnadataAI - Node.js Backend Server           ');
    console.log('====================================================');

    // 1. Connect Database
    await connectDB();

    // 2. Seed Verified ICAR Agricultural Knowledge Base Idempotently
    await treatmentService.seedInitialTreatments();
    console.log('[KNOWLEDGE BASE] Verified ICAR agricultural treatments initialized.');

    // 3. Check Python AI Microservice Health
    const aiStatus = await aiService.checkHealth();
    if (aiStatus.online) {
      console.log(`[AI SERVICE] Connected to Python inference service at ${env.PYTHON_INFERENCE_URL}`);
    } else {
      console.warn(`[AI SERVICE] Warning: ${aiStatus.error}`);
    }

    // 4. Start HTTP Server
    const server = app.listen(env.PORT, () => {
      console.log(`[SERVER] AnnadataAI API running in ${process.env.NODE_ENV || 'development'} on port ${env.PORT}`);
      console.log(`[SERVER] API Endpoint: http://localhost:${env.PORT}/api/health`);
    });

    // Graceful Shutdown
    const shutdown = async (signal) => {
      console.log(`\n[SHUTDOWN] Received ${signal}. Closing HTTP server and database...`);
      server.close(async () => {
        await disconnectDB();
        console.log('[SHUTDOWN] Cleanup complete. Process exiting.');
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));

    return { server };
  } catch (err) {
    console.error('[FATAL ERROR] Server startup failed:', err.message);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = { startServer };
