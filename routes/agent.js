/**
 * Agent Routing System
 * Routes user queries to appropriate specialists
 */

const express = require('express');
const router = express.Router();

// Define agents
const AGENTS = {
  sales: {
    id: 'sales_agent',
    name: 'Sales Agent',
    description: 'Specializes in property sales, pricing, and deals',
    keywords: ['buy', 'sale', 'price', 'offer', 'negotiate', 'deal', 'purchase'],
    availability: 'online',
    skills: ['property valuation', 'negotiation', 'closing deals']
  },
  support: {
    id: 'support_agent',
    name: 'Support Agent',
    description: 'Handles customer support and inquiries',
    keywords: ['help', 'issue', 'problem', 'support', 'error', 'complaint', 'refund'],
    availability: 'online',
    skills: ['troubleshooting', 'customer service', 'refunds']
  },
  property_expert: {
    id: 'property_expert',
    name: 'Property Expert',
    description: 'Expert in property details, amenities, and neighborhoods',
    keywords: ['property', 'house', 'apartment', 'bhk', 'amenity', 'neighborhood', 'area', 'location'],
    availability: 'online',
    skills: ['property analysis', 'market trends', 'neighborhood info']
  },
  finance: {
    id: 'finance_agent',
    name: 'Finance Agent',
    description: 'Specializes in loans, EMI, and financial planning',
    keywords: ['emi', 'loan', 'finance', 'bank', 'interest', 'mortgage', 'payment', 'installment'],
    availability: 'online',
    skills: ['EMI calculation', 'loan comparison', 'financial planning']
  },
  legal: {
    id: 'legal_agent',
    name: 'Legal Agent',
    description: 'Handles legal verification and documentation',
    keywords: ['rera', 'legal', 'document', 'verify', 'registration', 'deed', 'contract'],
    availability: 'online',
    skills: ['RERA verification', 'legal documentation', 'compliance']
  }
};

/**
 * GET /api/agent/process
 * Get process endpoint with example query (browser testing)
 */
router.get('/process', (req, res) => {
  const exampleQuery = req.query.query || 'Find 2BHK in Delhi under 50L';
  
  try {
    const result = processUserQuery(exampleQuery);
    
    // Format for Watson Assistant
    const watsonResponse = {
      output: {
        text: [result.response]
      },
      metadata: {
        intent: result.intent,
        agents_used: result.agents_used,
        parameters: result.parameters
      }
    };

    res.json(watsonResponse);
  } catch (error) {
    res.status(500).json({
      output: {
        text: [`Error: ${error.message}`]
      },
      success: false
    });
  }
});

/**
 * POST /api/agent/process
 * Main multi-agent processing endpoint
 * 
 * Body: { "query": "user request" }
 * Returns: Watson-compatible format { output: { text: [...] } }
 */
router.post('/process', (req, res) => {
  try {
    const { query } = req.body;

    if (!query || typeof query !== 'string') {
      return res.status(400).json({
        output: {
          text: ['Please provide a valid query']
        },
        success: false
      });
    }

    // Process the query
    const result = processUserQuery(query);

    // Format for Watson Assistant
    const watsonResponse = {
      output: {
        text: [result.response]
      },
      metadata: {
        intent: result.intent,
        agents_used: result.agents_used,
        parameters: result.parameters
      }
    };

    res.json(watsonResponse);
  } catch (error) {
    res.status(500).json({
      output: {
        text: [`Error: ${error.message}`]
      },
      success: false
    });
  }
});

/**
 * GET /api/agent
 * Get list of all available agents (Watson compatible format)
 */
router.get('/', (req, res) => {
  const agents = [
    {
      id: 'sales_agent',
      name: 'Sales Agent',
      skills: ['property valuation', 'deals', 'negotiation']
    },
    {
      id: 'finance_agent',
      name: 'Finance Agent',
      skills: ['EMI calculation', 'loan comparison', 'financial planning']
    },
    {
      id: 'legal_agent',
      name: 'Legal Agent',
      skills: ['RERA verification', 'legal documentation']
    },
    {
      id: 'property_expert',
      name: 'Property Expert',
      skills: ['property analysis', 'neighborhood info', 'market trends']
    },
    {
      id: 'support_agent',
      name: 'Support Agent',
      skills: ['customer service', 'troubleshooting', 'refunds']
    }
  ];

  // Format for Watson
  let agentListText = 'Here are available AI agents:\n\n';

  agents.forEach(agent => {
    agentListText += `• ${agent.name} – ${agent.skills.join(', ')}\n`;
  });

  res.json({
    output: {
      text: [agentListText]
    },
    agents: agents,
    timestamp: new Date().toISOString()
  });
});

/**
 * POST /api/agent
 * Main agent endpoint (Watson compatible format)
 */
router.post('/', (req, res) => {
  const { query, intent } = req.body;

  const agents = [
    {
      id: 'sales_agent',
      name: 'Sales Agent',
      skills: ['property valuation', 'deals', 'negotiation']
    },
    {
      id: 'finance_agent',
      name: 'Finance Agent',
      skills: ['EMI calculation', 'loan comparison', 'financial planning']
    },
    {
      id: 'legal_agent',
      name: 'Legal Agent',
      skills: ['RERA verification', 'legal documentation']
    },
    {
      id: 'property_expert',
      name: 'Property Expert',
      skills: ['property analysis', 'neighborhood info', 'market trends']
    },
    {
      id: 'support_agent',
      name: 'Support Agent',
      skills: ['customer service', 'troubleshooting', 'refunds']
    }
  ];

  // Format for Watson
  let agentListText = 'Here are available AI agents:\n\n';

  agents.forEach(agent => {
    agentListText += `• ${agent.name} – ${agent.skills.join(', ')}\n`;
  });

  res.json({
    output: {
      text: [agentListText]
    },
    agents: agents,
    query: query,
    timestamp: new Date().toISOString()
  });
});

/**
 * GET /api/agent/list
 * Get list of all available agents
 */
router.get('/list', (req, res) => {
  const agentList = Object.values(AGENTS).map(agent => ({
    id: agent.id,
    name: agent.name,
    description: agent.description,
    availability: agent.availability,
    skills: agent.skills
  }));

  res.json({
    success: true,
    count: agentList.length,
    agents: agentList,
    timestamp: new Date().toISOString()
  });
});

/**
 * GET /api/agent/:agentId
 * Get specific agent details
 */
router.get('/:agentId', (req, res) => {
  const { agentId } = req.params;
  
  const agent = Object.values(AGENTS).find(a => a.id === agentId);

  if (!agent) {
    return res.status(404).json({
      success: false,
      error: `Agent ${agentId} not found`
    });
  }

  res.json({
    success: true,
    agent: {
      id: agent.id,
      name: agent.name,
      description: agent.description,
      availability: agent.availability,
      skills: agent.skills,
      keywords: agent.keywords
    },
    endpoints: {
      sendMessage: `POST /api/agent/${agent.id}/message`,
      getStatus: `GET /api/agent/${agent.id}/status`,
      handoff: `POST /api/agent/${agent.id}/handoff`
    },
    timestamp: new Date().toISOString()
  });
});

/**
 * POST /api/agent/:agentId/message
 * Send message to specific agent
 */
router.post('/:agentId/message', (req, res) => {
  const { agentId } = req.params;
  const { message, userId } = req.body;

  const agent = Object.values(AGENTS).find(a => a.id === agentId);

  if (!agent) {
    return res.status(404).json({
      success: false,
      error: `Agent ${agentId} not found`
    });
  }

  res.json({
    success: true,
    agent: agent.name,
    message: 'Message queued for agent',
    sessionId: `session_${Date.now()}`,
    userId: userId || 'anonymous',
    agentId: agent.id,
    timestamp: new Date().toISOString()
  });
});

/**
 * GET /api/agent/:agentId/status
 * Check agent availability and status
 */
router.get('/:agentId/status', (req, res) => {
  const { agentId } = req.params;

  const agent = Object.values(AGENTS).find(a => a.id === agentId);

  if (!agent) {
    return res.status(404).json({
      success: false,
      error: `Agent ${agentId} not found`
    });
  }

  res.json({
    success: true,
    agent: agent.name,
    status: agent.availability,
    waitTime: '< 2 minutes',
    avgResponseTime: '15 seconds',
    queueLength: Math.floor(Math.random() * 5),
    timestamp: new Date().toISOString()
  });
});

/**
 * POST /api/agent/:agentId/handoff
 * Request handoff to specific agent
 */
router.post('/:agentId/handoff', (req, res) => {
  const { agentId } = req.params;
  const { sessionId, reason } = req.body;

  const agent = Object.values(AGENTS).find(a => a.id === agentId);

  if (!agent) {
    return res.status(404).json({
      success: false,
      error: `Agent ${agentId} not found`
    });
  }

  res.json({
    success: true,
    message: `Handoff to ${agent.name} initiated`,
    agentId: agent.id,
    agentName: agent.name,
    sessionId: sessionId || `session_${Date.now()}`,
    reason: reason || 'User requested',
    transferTime: '< 30 seconds',
    timestamp: new Date().toISOString()
  });
});

/**
 * Find the best agent for a query
 */
function findBestAgent(query) {
  const lowerQuery = query.toLowerCase();
  const scores = {};

  // Score each agent based on keyword matches
  Object.entries(AGENTS).forEach(([key, agent]) => {
    let score = 0;
    agent.keywords.forEach(keyword => {
      if (lowerQuery.includes(keyword)) {
        score += 1;
      }
    });
    scores[key] = score;
  });

  // Find best match
  const bestKey = Object.keys(scores).reduce((a, b) => 
    scores[a] > scores[b] ? a : b
  );

  const bestScore = scores[bestKey];
  const maxScore = Math.max(...Object.values(scores));
  const confidence = maxScore > 0 ? (bestScore / maxScore) * 100 : 50;

  return {
    agent: AGENTS[bestKey],
    confidence: Math.round(confidence),
    reasoning: `Query matched ${bestKey} agent keywords`
  };
}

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
      action: AGENTS[key].tools ? AGENTS[key].tools[0] : 'processing',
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
    agent.keywords.forEach(keyword => {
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
    else if (intent === 'location_insights') agents.push('property_expert');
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
        const emi = calculateEMI(params.price, 7, 20);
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

    case 'property_expert':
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
  if (agentResponses.property_expert) {
    combined += `• ${agentResponses.property_expert.result}\n`;
  }

  return combined;
}

module.exports = router;
