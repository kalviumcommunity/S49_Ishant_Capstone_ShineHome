const mongoose = require('mongoose');

let usingFallback = true;

/**
 * Connect to MongoDB Atlas when MONGO_URI is configured, otherwise
 * continue running with the in-memory seed dataset fallback.
 */
async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri.includes('<username>')) {
    usingFallback = true;
    console.warn('MONGO_URI not configured; running with in-memory seed data fallback.');
    return false;
  }

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000
    });
    usingFallback = false;
    console.log('Connected to MongoDB.');
    return true;
  } catch (err) {
    usingFallback = true;
    console.warn(`MongoDB connection failed (${err.message}); falling back to in-memory seed data.`);
    return false;
  }
}

/**
 * Return true only when an active Mongoose connection is ready for queries.
 */
function isDbConnected() {
  return !usingFallback && mongoose.connection.readyState === 1;
}

/**
 * Return a human-readable database status string for health checks.
 */
function getDbStatus() {
  return isDbConnected() ? 'connected' : 'in-memory-fallback';
}

module.exports = {
  connectDB,
  isDbConnected,
  getDbStatus
};
