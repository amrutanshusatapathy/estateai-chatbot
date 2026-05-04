/**
 * Property Routes
 * Endpoints for property search, listing, and management
 */

const express = require('express');
const router = express.Router();
const db = require('../config/database');

/**
 * GET /api/properties
 * Get all properties or search with filters
 * 
 * Query Parameters:
 * - city: Filter by city
 * - bedrooms: Minimum bedrooms
 * - minPrice: Minimum price
 * - maxPrice: Maximum price
 * - type: Property type (apartment, villa, flat)
 * - listingType: buy, rent, invest
 * - limit: Number of results (default 20)
 * - page: Page number (default 1)
 */
router.get('/', (req, res) => {
  try {
    const { limit = 20, page = 1, ...filters } = req.query;

    // Parse numeric filters
    if (filters.bedrooms) filters.bedrooms = parseInt(filters.bedrooms);
    if (filters.minPrice) filters.minPrice = parseInt(filters.minPrice);
    if (filters.maxPrice) filters.maxPrice = parseInt(filters.maxPrice);

    // Search properties
    let properties = db.searchProperties(filters);

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const startIdx = (pageNum - 1) * limitNum;
    const endIdx = startIdx + limitNum;

    const totalProperties = properties.length;
    properties = properties.slice(startIdx, endIdx);

    res.json({
      success: true,
      data: properties,
      pagination: {
        total: totalProperties,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(totalProperties / limitNum)
      },
      filters: Object.keys(filters).length > 0 ? filters : 'none'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/properties/search
 * Advanced property search with AI-friendly natural language input
 * 
 * Query Parameters:
 * - query: Natural language search query
 *   Examples: "3 BHK under 80 lakhs in Chandigarh", "2 BHK flat for rent in Ludhiana"
 */
router.get('/search', (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        error: 'Search query is required'
      });
    }

    // Simple natural language parsing
    // In a real system, this would use NLP/ML
    const lowerQuery = query.toLowerCase();
    const filters = {};

    // Extract BHK/bedrooms
    const bhkMatch = query.match(/(\d+)\s*bhk/i);
    if (bhkMatch) {
      filters.bedrooms = parseInt(bhkMatch[1]);
    }

    // Extract price range
    const priceMatch = query.match(/(?:under|below|upto|₹|rs)\s*(\d+)\s*(?:lakh|lac|crore)/i);
    if (priceMatch) {
      const amount = parseFloat(priceMatch[1]);
      filters.maxPrice = amount < 100 ? amount * 100000 : amount * 10000000;
    }

    // Extract city
    const cities = ['chandigarh', 'ludhiana', 'mohali', 'amritsar', 'patiala'];
    for (const city of cities) {
      if (lowerQuery.includes(city)) {
        filters.city = city;
        break;
      }
    }

    // Extract listing type
    if (lowerQuery.includes('rent')) filters.listingType = 'rent';
    if (lowerQuery.includes('buy') || lowerQuery.includes('purchase')) filters.listingType = 'buy';
    if (lowerQuery.includes('invest') || lowerQuery.includes('investment')) {
      filters.listingType = 'invest';
    }

    const properties = db.searchProperties(filters);

    res.json({
      success: true,
      query,
      interpretedFilters: filters,
      data: properties,
      count: properties.length
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/properties/:id
 * Get single property by ID
 */
router.get('/:id', (req, res) => {
  try {
    const property = db.getPropertyById(req.params.id);

    if (!property) {
      return res.status(404).json({
        success: false,
        error: 'Property not found'
      });
    }

    res.json({
      success: true,
      data: property
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/properties
 * Create new property listing (admin only)
 */
router.post('/', (req, res) => {
  try {
    const {
      title,
      type,
      bedrooms,
      bathrooms,
      area,
      price,
      rentalPrice,
      location,
      city,
      description,
      amenities,
      listingType,
      reraNumber
    } = req.body;

    // Validate required fields
    if (!title || !type || !bedrooms || !location || !city) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      });
    }

    const newProperty = db.addProperty({
      title,
      type,
      bedrooms,
      bathrooms,
      area,
      price,
      rentalPrice,
      currency: 'INR',
      location,
      city,
      description,
      amenities: amenities || [],
      listingType: listingType || 'buy',
      status: 'active',
      reraNumber,
      reraRegistered: !!reraNumber,
      rating: 0
    });

    res.status(201).json({
      success: true,
      message: 'Property created successfully',
      data: newProperty
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/properties/featured/top
 * Get top featured properties
 */
router.get('/featured/top', (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const properties = db.getAllProperties()
      .sort((a, b) => (b.rating || 0) - (a.rating || 0))
      .slice(0, limit);

    res.json({
      success: true,
      data: properties
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
