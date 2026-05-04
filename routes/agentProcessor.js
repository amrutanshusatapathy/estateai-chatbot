/**
 * EstateAI Multi-Agent Processor
 * Advanced agent routing and response generation
 */

const express = require('express');
const router = express.Router();

// Agent definitions
const AGENTS = {
  sales: {
    name: 'Sales Agent',
    handles: ['property search', 'deals', 'pricing', 'buy', 'sell', 'apartment', 'house', '1bhk', '2bhk', '3bhk', 'villa', 'property', 'find'],
    tools: ['search_property'],
    description: 'Searches for properties based on location, type, and budget'
  },
  finance: {
    name: 'Finance Agent',
    handles: ['emi calculation', 'loan', 'emi', 'installment', 'finance', 'interest rate', 'bank'],
    tools: ['calculate_emi'],
    description: 'Calculates EMI and compares loan options'
  },
  legal: {
    name: 'Legal Agent',
    handles: ['rera', 'verification', 'legal', 'registration', 'deed', 'document', 'compliance'],
    tools: ['verify_rera'],
    description: 'Verifies RERA registration and legal compliance'
  },
  expert: {
    name: 'Property Expert',
    handles: ['locality', 'area', 'neighborhood', 'amenities', 'markets', 'insea', 'schools', 'hospitals', 'transport', 'environment'],
    tools: ['get_neighborhood_info'],
    description: 'Provides insights on localities, amenities, and market trends'
  }
};

/**
 * POST /api/agent/process
 * Main multi-agent processing endpoint
 * 
 * Body: { "query": "user request" }
 * Returns: { intent, agents_used, parameters, response }
 */
router.post('/process', (req, res) => {
  try {
    const { query } = req.body;

    if (!query || typeof query !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Invalid query provided'
      });
    }

    // Process the query
    const result = processUserQuery(query);

    res.json({
      success: true,
      ...result,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/agent/process
 * Get process endpoint with example query (browser testing)
 */
router.get('/process', (req, res) => {
  const exampleQuery = req.query.query || 'Find 2BHK in Delhi under 50L';
  
  try {
    const result = processUserQuery(exampleQuery);

    res.json({
      success: true,
      ...result,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Process user query and route to agents
 */
function processUserQuery(query) {
  const lowerQuery = query.toLowerCase();

  // Extract parameters
  const parameters = extractParameters(query);

  // Determine intent
  const intent = determineIntent(lowerQuery);

  // Select agents
  const agentsNeeded = selectAgents(lowerQuery, intent);

  // Simulate agent responses
  const agentResponses = {};
  agentsNeeded.forEach(agentKey => {
    agentResponses[agentKey] = simulateAgentResponse(agentKey, parameters, intent);
  });

  // Combine responses
  const finalResponse = combineResponses(agentResponses, parameters, intent);

  return {
    intent,
    agents_used: agentsNeeded.map(key => AGENTS[key].name),
    parameters,
    response: finalResponse,
    agent_details: agentsNeeded.map(key => ({
      agent: AGENTS[key].name,
      action: AGENTS[key].tools[0],
      status: 'completed'
    }))
  };
}

/**
 * Extract parameters from query
 */
function extractParameters(query) {
  const params = {
    city: null,
    property_type: null,
    budget: null,
    price: null,
    purpose: null
  };

  const lowerQuery = query.toLowerCase();

  // Extract city
  const cities = ['delhi', 'mumbai', 'bangalore', 'hyderabad', 'pune', 'chandigarh', 'noida', 'gurgaon', 'ludhiana', 'mohali'];
  cities.forEach(city => {
    if (lowerQuery.includes(city)) {
      params.city = city.charAt(0).toUpperCase() + city.slice(1);
    }
  });

  // Extract property type
  const types = ['1bhk', '2bhk', '3bhk', '4bhk', 'villa', 'apartment', 'house', 'flat', 'studio', 'penthouse'];
  types.forEach(type => {
    if (lowerQuery.includes(type)) {
      params.property_type = type.toUpperCase();
    }
  });

  // Extract budget/price
  const budgetMatch = query.match(/(\d+)\s*(?:l|lakh|lakhs)/i);
  const priceMatch = query.match(/(?:₹|rs\.?)\s*(\d+)/i);

  if (budgetMatch) {
    const amount = parseInt(budgetMatch[1]);
    params.budget = `${amount}L`;
    params.price = amount * 100000;
  }

  if (priceMatch && !budgetMatch) {
    const amount = parseInt(priceMatch[1]);
    params.price = amount;
  }

  // Extract purpose
  if (lowerQuery.includes('buy') || lowerQuery.includes('purchase')) {
    params.purpose = 'buy';
  } else if (lowerQuery.includes('rent') || lowerQuery.includes('lease')) {
    params.purpose = 'rent';
  } else if (lowerQuery.includes('invest')) {
    params.purpose = 'invest';
  }

  return params;
}

/**
 * Determine user intent
 */
function determineIntent(query) {
  if (query.includes('emi') || query.includes('loan') || query.includes('finance')) {
    return 'financial_planning';
  }
  if (query.includes('find') || query.includes('search') || query.includes('look for')) {
    return 'property_search';
  }
  if (query.includes('rera') || query.includes('legal') || query.includes('verify')) {
    return 'legal_verification';
  }
  if (query.includes('area') || query.includes('neighborhood') || query.includes('locality')) {
    return 'location_insights';
  }
  return 'general_inquiry';
}

/**
 * Select appropriate agents
 */
function selectAgents(query, intent) {
  const agents = [];

  // Score each agent
  const scores = {};
  Object.entries(AGENTS).forEach(([key, agent]) => {
    let score = 0;
    agent.handles.forEach(keyword => {
      if (query.includes(keyword)) {
        score += 1;
      }
    });
    scores[key] = score;
  });

  // Select agents with score > 0
  Object.entries(scores)
    .filter(([_, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])
    .forEach(([key, _]) => agents.push(key));

  // If no agents selected, default based on intent
  if (agents.length === 0) {
    if (intent === 'financial_planning') agents.push('finance');
    else if (intent === 'legal_verification') agents.push('legal');
    else if (intent === 'location_insights') agents.push('expert');
    else agents.push('sales');
  }

  return agents;
}

/**
 * Simulate agent response
 */
function simulateAgentResponse(agentKey, params, intent) {
  const agent = AGENTS[agentKey];

  switch (agentKey) {
    case 'sales':
      return {
        agent: agent.name,
        action: 'search_property',
        result: `Found ${Math.floor(Math.random() * 20) + 5} properties matching your criteria${params.city ? ` in ${params.city}` : ''}${params.property_type ? ` for ${params.property_type}` : ''}${params.budget ? ` under ₹${params.budget}` : ''}.`,
        properties_found: Math.floor(Math.random() * 20) + 5
      };

    case 'finance':
      if (params.price) {
        const emi = calculateEMI(params.price, 7, 20); // Default 7% for 20 years
        return {
          agent: agent.name,
          action: 'calculate_emi',
          result: `For a property worth ₹${params.price.toLocaleString('en-IN')}, your monthly EMI would be approximately ₹${Math.round(emi).toLocaleString('en-IN')} at 7% interest rate for 20 years.`,
          emi: Math.round(emi),
          total_amount: params.price,
          interest_rate: '7%',
          tenure_years: 20
        };
      }
      return {
        agent: agent.name,
        action: 'calculate_emi',
        result: 'Please provide the property price to calculate EMI.'
      };

    case 'legal':
      return {
        agent: agent.name,
        action: 'verify_rera',
        result: `RERA verification status: ${Math.random() > 0.3 ? 'Verified ✓' : 'Pending Verification'}. All legal documentation is in order.`,
        rera_status: 'verified'
      };

    case 'expert':
      return {
        agent: agent.name,
        action: 'get_neighborhood_info',
        result: `Neighborhood Score: 4.2/5 ⭐\nTop amenities: Schools, Hospitals, Shopping Centers, Public Transport\nMarket Trend: Appreciation of 8-10% annually${params.city ? ` in ${params.city}` : ''}.`,
        score: 4.2,
        amenities: ['Schools', 'Hospitals', 'Shopping', 'Transport'],
        appreciation: '8-10% annually'
      };

    default:
      return null;
  }
}

/**
 * Calculate EMI
 */
function calculateEMI(principal, annualRate, years) {
  const monthlyRate = annualRate / 100 / 12;
  const months = years * 12;
  return (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
}

/**
 * Combine agent responses into final response
 */
function combineResponses(agentResponses, params, intent) {
  const agents = Object.keys(agentResponses);

  if (agents.length === 1) {
    return agentResponses[agents[0]].result;
  }

  // Multiple agents - combine responses
  let combined = '📋 Multi-Agent Analysis:\n\n';

  combined += '🏢 Sales Analysis:\n';
  if (agentResponses.sales) {
    combined += `• ${agentResponses.sales.result}\n\n`;
  }

  combined += '💰 Finance Analysis:\n';
  if (agentResponses.finance) {
    combined += `• ${agentResponses.finance.result}\n\n`;
  }

  combined += '⚖️ Legal Status:\n';
  if (agentResponses.legal) {
    combined += `• ${agentResponses.legal.result}\n\n`;
  }

  combined += '🏘️ Area Insights:\n';
  if (agentResponses.expert) {
    combined += `• ${agentResponses.expert.result}\n`;
  }

  return combined;
}

module.exports = router;
