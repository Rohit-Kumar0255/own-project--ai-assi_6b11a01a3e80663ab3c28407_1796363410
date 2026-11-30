const mongoose = require('mongoose');
const dns = require('dns');
const env = require('./env');

let mongodInstance = null;

/**
 * Mask sensitive credentials from MongoDB URI for safe terminal and log output
 */
const maskMongoUri = (uri) => {
  if (!uri) return '[UNDEFINED]';
  return uri.replace(/\/\/(.*):(.*)@/, '//***:***@');
};

const connectDB = async () => {
  if (!env.MONGO_URI) {
    const errMsg = '[DATABASE CRITICAL] MONGO_URI is not defined in backend/.env. Please configure a valid MongoDB Atlas connection string.';
    console.error(errMsg);
    throw new Error(errMsg);
  }

  if (env.MONGO_URI.startsWith('mongodb+srv://')) {
    const dnsServers = process.env.MONGO_DNS_SERVERS
      ? process.env.MONGO_DNS_SERVERS.split(',').map(server => server.trim()).filter(Boolean)
      : ['1.1.1.1', '8.8.8.8'];

    try {
      dns.setServers(dnsServers);
      console.log(`[DATABASE] Using configured DNS servers for Atlas SRV lookup: ${dnsServers.join(', ')}`);
    } catch (dnsErr) {
      console.warn(`[DATABASE WARNING] Could not configure MongoDB DNS servers: ${dnsErr.message}`);
    }
  }

  const maskedUri = maskMongoUri(env.MONGO_URI);
  console.log(`[DATABASE] Connecting to MongoDB Atlas: ${maskedUri}...`);

  try {
    const conn = await mongoose.connect(env.MONGO_URI, {
      dbName: 'annadataai',
      serverSelectionTimeoutMS: 8000,
      autoIndex: true // Ensure defined schema indexes are created
    });

    console.log('[DATABASE] MongoDB Atlas connected successfully.');
    console.log(`[DATABASE] Host: ${conn.connection.host}`);
    console.log(`[DATABASE] Database: ${conn.connection.name}`);

    // Event listeners for connection lifecycle
    mongoose.connection.on('error', (err) => {
      console.error('[DATABASE ERROR] Mongoose connection error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('[DATABASE WARNING] Mongoose disconnected from MongoDB Atlas.');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('[DATABASE] Mongoose reconnected to MongoDB Atlas.');
    });

    return conn;
  } catch (err) {
    console.error(`[DATABASE CRITICAL] Could not connect to MongoDB Atlas (${maskedUri}):`);
    console.error(`[DATABASE ERROR DETAIL] ${err.message}`);

    // Silent fallback to MongoMemoryServer is strictly disabled for normal development and production
    throw new Error(`Atlas connection failure: ${err.message}. Application startup aborted.`);
  }
};

const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.log('[DATABASE] Mongoose connection closed cleanly.');
  }
  if (mongodInstance) {
    await mongodInstance.stop();
  }
};

module.exports = { connectDB, disconnectDB, maskMongoUri };
