/**
 * User Management Routes
 * Endpoints for user authentication and profile management
 */

const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { v4: uuidv4 } = require('uuid');

/**
 * POST /api/users/register
 * Register a new user
 * 
 * Body Parameters:
 * - name: User full name (required)
 * - email: User email (required)
 * - phone: User phone number (required)
 * - password: User password (required, min 6 chars)
 * - city: Preferred city (optional)
 */
router.post('/register', (req, res) => {
  try {
    const { name, email, phone, password, city } = req.body;

    // Validate required fields
    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        error: 'Name, email, phone, and password are required'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Password must be at least 6 characters'
      });
    }

    // Check if user already exists
    const existingUser = db.getUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'User already registered with this email'
      });
    }

    // Create new user
    const user = db.createUser({
      name,
      email,
      phone,
      password: Buffer.from(password).toString('base64'), // Basic encoding (use bcrypt in production)
      city: city || '',
      preferences: {
        budget: null,
        propertyType: null,
        bhk: null
      },
      savedProperties: [],
      scheduledVisits: [],
      status: 'active'
    });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        createdAt: user.createdAt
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
 * POST /api/users/login
 * Login user
 * 
 * Body Parameters:
 * - email: User email (required)
 * - password: User password (required)
 */
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required'
      });
    }

    const user = db.getUserByEmail(email);

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    // Verify password (basic comparison - use bcrypt in production)
    const decodedPwd = Buffer.from(user.password, 'base64').toString('utf-8');
    if (decodedPwd !== password) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        city: user.city,
        preferences: user.preferences,
        token: generateMockToken(user.id)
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
 * GET /api/users/:userId
 * Get user profile
 * 
 * Parameters:
 * - userId: User ID
 */
router.get('/:userId', (req, res) => {
  try {
    const user = db.getUserById(req.params.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Don't return password
    const { password, ...safeUser } = user;

    res.json({
      success: true,
      data: safeUser
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * PUT /api/users/:userId
 * Update user profile
 * 
 * Parameters:
 * - userId: User ID
 * 
 * Body: User data to update
 */
router.put('/:userId', (req, res) => {
  try {
    const user = db.getUserById(req.params.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Update allowed fields
    const allowedFields = ['name', 'phone', 'city', 'preferences'];
    for (const field of allowedFields) {
      if (req.body[field]) {
        user[field] = req.body[field];
      }
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: user
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/users/:userId/preferences
 * Save user preferences for property search
 * 
 * Parameters:
 * - userId: User ID
 * 
 * Body Parameters:
 * - budget: Budget range (e.g., "50-80 lakh")
 * - propertyType: Property type (apartment, villa, flat)
 * - bhk: Number of bedrooms
 * - city: Preferred city
 * - amenities: Required amenities
 */
router.post('/:userId/preferences', (req, res) => {
  try {
    const user = db.getUserById(req.params.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    user.preferences = {
      budget: req.body.budget || user.preferences.budget,
      propertyType: req.body.propertyType || user.preferences.propertyType,
      bhk: req.body.bhk || user.preferences.bhk,
      city: req.body.city || '',
      amenities: req.body.amenities || []
    };

    res.json({
      success: true,
      message: 'Preferences saved successfully',
      data: user.preferences
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/users/:userId/saved-properties
 * Add property to user's saved list
 * 
 * Parameters:
 * - userId: User ID
 * 
 * Body Parameters:
 * - propertyId: Property ID to save
 */
router.post('/:userId/saved-properties', (req, res) => {
  try {
    const { propertyId } = req.body;
    const user = db.getUserById(req.params.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    if (!propertyId) {
      return res.status(400).json({
        success: false,
        error: 'Property ID is required'
      });
    }

    // Avoid duplicates
    if (user.savedProperties.includes(propertyId)) {
      return res.status(400).json({
        success: false,
        error: 'Property already saved'
      });
    }

    user.savedProperties.push(propertyId);

    res.json({
      success: true,
      message: 'Property saved successfully',
      data: user.savedProperties
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/users/:userId/saved-properties
 * Get user's saved properties
 * 
 * Parameters:
 * - userId: User ID
 */
router.get('/:userId/saved-properties', (req, res) => {
  try {
    const user = db.getUserById(req.params.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user.savedProperties,
      count: user.savedProperties.length
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * DELETE /api/users/:userId/saved-properties/:propertyId
 * Remove property from saved list
 * 
 * Parameters:
 * - userId: User ID
 * - propertyId: Property ID to remove
 */
router.delete('/:userId/saved-properties/:propertyId', (req, res) => {
  try {
    const user = db.getUserById(req.params.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    const index = user.savedProperties.indexOf(req.params.propertyId);
    if (index > -1) {
      user.savedProperties.splice(index, 1);
    }

    res.json({
      success: true,
      message: 'Property removed from saved list',
      data: user.savedProperties
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/users
 * Get all users (admin only)
 */
router.get('/', (req, res) => {
  try {
    const users = db.getAllUsers();
    res.json({
      success: true,
      data: users.map(u => ({
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        city: u.city,
        createdAt: u.createdAt
      })),
      count: users.length
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Generate mock JWT token
 */
function generateMockToken(userId) {
  return Buffer.from(JSON.stringify({
    userId,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60) // 7 days
  })).toString('base64');
}

module.exports = router;
