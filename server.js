/**
 * EstateAI Backend Server
 * Real Estate Chatbot API powered by IBM Watson X Assistant
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const bodyParser = require('body-parser');
require('dotenv').config();

// Import routes
const propertyRoutes = require('./routes/properties');
const emiRoutes = require('./routes/emi');
const neighborhoodRoutes = require('./routes/neighborhood');
const reraRoutes = require('./routes/rera');
const visitRoutes = require('./routes/visits');
const webhookRoutes = require('./routes/webhook');
const userRoutes = require('./routes/users');
const agentRoutes = require('./routes/agent');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3001;

// ═══════════════════════════════════════
// MIDDLEWARE
// ═══════════════════════════════════════

// Security
app.use(helmet());

// CORS
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['*'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Parse JSON
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ limit: '10mb', extended: true }));

// Logging
app.use(morgan('combined'));

// ═══════════════════════════════════════
// ROUTES
// ═══════════════════════════════════════

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'EstateAI Backend API',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API Documentation
app.get('/api', (req, res) => {
  res.json({
    name: 'EstateAI Backend API',
    version: '1.0.0',
    endpoints: {
      '/health': 'Service health check',
      '/api/properties': 'Property search and listing',
      '/api/emi': 'EMI calculations',
      '/api/neighborhood': 'Neighborhood information',
      '/api/rera': 'RERA verification',
      '/api/visits': 'Visit scheduling',
      '/api/webhook': 'Watson Assistant webhooks',
      '/api/users': 'User management'
    }
  });
});

// Register API routes
app.use('/api/properties', propertyRoutes);
app.use('/api/emi', emiRoutes);
app.use('/api/neighborhood', neighborhoodRoutes);
app.use('/api/rera', reraRoutes);
app.use('/api/visits', visitRoutes);
app.use('/api/webhook', webhookRoutes);
app.use('/api/users', userRoutes);
app.use('/api/agent', agentRoutes);

// ═══════════════════════════════════════
// ERROR HANDLING
// ═══════════════════════════════════════

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.originalUrl} not found`,
    status: 404
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    status: err.status || 500,
    timestamp: new Date().toISOString()
  });
});

// ═══════════════════════════════════════
// SERVER STARTUP
// ═══════════════════════════════════════

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════╗
║                                                   ║
║  🏡 EstateAI Backend Server                       ║
║  Version 1.0.0                                    ║
║                                                   ║
║  ✓ Server running on http://localhost:${PORT}   ║
║  ✓ Environment: ${process.env.NODE_ENV || 'development'}         ║
║  ✓ Watson Integration ID: ${process.env.WATSON_INTEGRATION_ID ? '✓ Configured' : '✗ Not Set'}    ║
║                                                   ║
╚═══════════════════════════════════════════════════╝
  `);
});

module.exports = app;
