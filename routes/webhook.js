/**
 * IBM Watson Assistant Webhook Routes
 * Endpoints for receiving webhook calls from Watson Assistant
 */

const express = require('express');
const router = express.Router();
const db = require('../config/database');
const emiCalc = require('../utils/emiCalculator');
const neighborhood = require('../utils/neighborhoodInfo');
const rera = require('../utils/reraVerification');

/**
 * POST /api/webhook/watson
 * Main webhook endpoint for Watson Assistant
 * Watson sends requests here for fulfilling intents
 * 
 * Body: Watson service request payload
 */
router.post('/watson', (req, res) => {
  try {
    const { input, context } = req.body;

    if (!input || !input.text) {
      return res.status(400).json({
        success: false,
        error: 'Invalid webhook payload'
      });
    }

    const userQuery = input.text.toLowerCase();

    // Route to appropriate handler based on intent
    let response = routeToHandler(userQuery, context);

    res.json({
      success: true,
      output: {
        text: response.text,
        context: {
          ...context,
          lastAction: response.action,
          data: response.data
        }
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Route user query to appropriate handler
 */
function routeToHandler(query, context = {}) {
  // Property search
  if (query.includes('find') || query.includes('search') || query.includes('property') || query.includes('bhk')) {
    return handlePropertySearch(query, context);
  }

  // EMI calculation
  if (query.includes('emi') || query.includes('loan') || query.includes('installment')) {
    return handleEMICalculation(query, context);
  }

  // Neighborhood info
  if (query.includes('neighborhood') || query.includes('nearby') || query.includes('around')) {
    return handleNeighborhoodQuery(query, context);
  }

  // RERA verification
  if (query.includes('rera') || query.includes('registered') || query.includes('legal')) {
    return handleRERAQuery(query, context);
  }

  // Visit scheduling
  if (query.includes('visit') || query.includes('schedule') || query.includes('site')) {
    return handleVisitScheduling(query, context);
  }

  // Default fallback
  return {
    text: 'I can help you with: Property search, EMI calculation, neighborhood info, RERA verification, and visit scheduling. What would you like to know?',
    action: 'fallback',
    data: {}
  };
}

/**
 * Handle property search requests
 */
function handlePropertySearch(query, context) {
  const properties = db.searchProperties({});
  
  return {
    text: `I found ${properties.length} properties. Here are the top matches:\n` +
          properties.slice(0, 3).map(p => 
            `📍 ${p.title}\n${p.location} • ₹${(p.price || p.rentalPrice).toLocaleString('en-IN')}`
          ).join('\n\n'),
    action: 'property_search',
    data: { properties: properties.slice(0, 3) }
  };
}

/**
 * Handle EMI calculation requests
 */
function handleEMICalculation(query, context) {
  // Extract numbers from query
  const numbers = query.match(/\d+\.?\d*/g);
  
  if (!numbers || numbers.length < 2) {
    return {
      text: 'To calculate EMI, I need:\n1. Loan amount (principal)\n2. Annual interest rate\n3. Tenure in years\n\nExample: "Calculate EMI for 50 lakh at 7% for 20 years"',
      action: 'emi_query',
      data: {}
    };
  }

  const principal = parseFloat(numbers[0]) * 100000; // Assuming lakhs
  const rate = parseFloat(numbers[1]);
  const years = numbers[2] ? parseFloat(numbers[2]) : 20;

  const emi = emiCalc.calculateEMI(principal, rate, years);

  return {
    text: `📊 EMI Calculation:\n` +
          `Monthly EMI: ₹${emi.emi.toLocaleString('en-IN')}\n` +
          `Total Payment: ₹${emi.totalPayment.toLocaleString('en-IN')}\n` +
          `Total Interest: ₹${emi.totalInterest.toLocaleString('en-IN')}\n` +
          `Tenure: ${years} years`,
    action: 'emi_calculated',
    data: { emi }
  };
}

/**
 * Handle neighborhood queries
 */
function handleNeighborhoodQuery(query, context) {
  // Detect location from query
  const locations = ['Chandigarh', 'Ludhiana', 'Mohali'];
  let detectedLocation = null;

  for (const loc of locations) {
    if (query.includes(loc.toLowerCase())) {
      detectedLocation = loc;
      break;
    }
  }

  if (!detectedLocation) {
    return {
      text: 'Which location would you like to know about?\n- Sector 22, Chandigarh\n- Model Town, Ludhiana\n- Aerocity, Mohali',
      action: 'neighborhood_query',
      data: {}
    };
  }

  const score = neighborhood.calculateNeighborhoodScore(`${detectedLocation}`);
  
  return {
    text: `🏘️ Neighborhood Score for ${detectedLocation}:\n` +
          `Overall: ${score.overallScore}/5 ⭐\n` +
          `Education: ${score.categoryScores.education}/5\n` +
          `Healthcare: ${score.categoryScores.healthcare}/5\n` +
          `Shopping: ${score.categoryScores.shopping}/5\n\n` +
          `${score.recommendation}`,
    action: 'neighborhood_info',
    data: { score }
  };
}

/**
 * Handle RERA verification queries
 */
function handleRERAQuery(query, context) {
  // Extract RERA number if provided
  const reraMatch = query.match(/rera\/[a-z]+\/p-\d+\/\d+/i);
  
  if (!reraMatch) {
    return {
      text: 'Please provide the RERA registration number to verify.\n' +
            'Format: RERA/STATE/P-XXX/XXX\n' +
            'Example: "Verify RERA/CH/P-123/456"',
      action: 'rera_query',
      data: {}
    };
  }

  const reraNumber = reraMatch[0].toUpperCase();
  const verification = rera.verifyRERA(reraNumber);

  if (!verification.found) {
    return {
      text: `⚠️ RERA registration ${reraNumber} not found.\n` +
            `${verification.recommendation}`,
      action: 'rera_not_found',
      data: {}
    };
  }

  return {
    text: `✅ RERA Verified!\n` +
          `Project: ${verification.projectName}\n` +
          `Developer: ${verification.developer}\n` +
          `Status: ${verification.status}\n` +
          `Valid until: ${verification.expiryDate}\n\n` +
          `${rera.generateRecommendations(verification, {})[0]}`,
    action: 'rera_verified',
    data: { verification }
  };
}

/**
 * Handle visit scheduling
 */
function handleVisitScheduling(query, context) {
  return {
    text: 'To schedule a property visit, I\'ll need:\n' +
          '1. Property name or ID\n' +
          '2. Your name\n' +
          '3. Email address\n' +
          '4. Phone number\n' +
          '5. Preferred date and time\n\n' +
          'Ready? Let\'s schedule your visit!',
    action: 'visit_scheduling_start',
    data: {}
  };
}

/**
 * POST /api/webhook/watson/actions
 * Handle Watson action requests
 */
router.post('/watson/actions', (req, res) => {
  try {
    const { action, params } = req.body;

    let result = {};

    switch (action) {
      case 'search_properties':
        result = {
          properties: db.searchProperties(params || {})
        };
        break;
      case 'calculate_emi':
        result = emiCalc.calculateEMI(params.principal, params.rate, params.years);
        break;
      case 'verify_rera':
        result = rera.verifyRERA(params.reraNumber);
        break;
      case 'get_neighborhood':
        result = neighborhood.calculateNeighborhoodScore(params.location);
        break;
      default:
        result = { error: 'Unknown action' };
    }

    res.json({
      success: true,
      action,
      data: result
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/webhook/test
 * Test webhook endpoint
 */
router.post('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Webhook is working correctly',
    timestamp: new Date().toISOString(),
    receivedData: req.body
  });
});

/**
 * GET /api/webhook/test
 * Test webhook endpoint (GET for browser testing)
 */
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Webhook is working correctly',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    port: process.env.PORT
  });
});

module.exports = router;
