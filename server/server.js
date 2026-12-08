require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB, getDbStatus } = require('./config/db');
const designsRouter = require('./routes/designs');
const productsRouter = require('./routes/products');
const ordersRouter = require('./routes/orders');
const aiRouter = require('./routes/ai');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

/**
 * GET /
 * Root endpoint confirming the ShineHome API service is live.
 */
app.get('/', (req, res) => {
  res.status(200).json({
    service: 'ShineHome API',
    status: 'ok',
    health: '/api/health',
    timestamp: new Date().toISOString()
  });
});

/**
 * GET /api/health
 * Health check reporting server status, current timestamp, and database state.
 */
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    dbState: getDbStatus()
  });
});

app.use('/api/designs', designsRouter);
app.use('/api/products', productsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/ai', aiRouter);

app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
});

app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error'
  });
});

async function startServer() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`ShineHome API server listening on port ${PORT}`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = app;
