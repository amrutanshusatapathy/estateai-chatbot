/**
 * Neighborhood Information Routes
 * Endpoints for neighborhood and location data
 */

const express = require('express');
const router = express.Router();
const neighborhood = require('../utils/neighborhoodInfo');

/**
 * GET /api/neighborhood/:location
 * Get neighborhood information for a location
 * 
 * Parameters:
 * - location: Address/location name (e.g., "Sector 22, Chandigarh")
 */
router.get('/:location', (req, res) => {
  try {
    const info = neighborhood.getNeighborhoodInfo(decodeURIComponent(req.params.location));

    if (info.error) {
      return res.status(404).json({
        success: false,
        error: info.error
      });
    }

    res.json({
      success: true,
      data: info
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/neighborhood/:location/amenities/:category
 * Get specific amenity category for a location
 * 
 * Parameters:
 * - location: Address/location name
 * - category: Amenity type (schools, hospitals, shopping, transport, parks, restaurants)
 */
router.get('/:location/amenities/:category', (req, res) => {
  try {
    const location = decodeURIComponent(req.params.location);
    const category = req.params.category;

    const amenities = neighborhood.getAmenitiesByCategory(location, category);

    if (amenities.length === 0) {
      return res.status(404).json({
        success: false,
        error: `No ${category} data found for this location`
      });
    }

    res.json({
      success: true,
      location,
      category,
      count: amenities.length,
      data: amenities
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/neighborhood/:location/score
 * Get neighborhood score breakdown
 * 
 * Parameters:
 * - location: Address/location name
 */
router.get('/:location/score', (req, res) => {
  try {
    const score = neighborhood.calculateNeighborhoodScore(decodeURIComponent(req.params.location));

    if (score.error) {
      return res.status(404).json({
        success: false,
        error: score.error
      });
    }

    res.json({
      success: true,
      data: score
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/neighborhood/compare
 * Compare two neighborhoods
 * 
 * Body Parameters:
 * - location1: First location (required)
 * - location2: Second location (required)
 */
router.post('/compare', (req, res) => {
  try {
    const { location1, location2 } = req.body;

    if (!location1 || !location2) {
      return res.status(400).json({
        success: false,
        error: 'Both location1 and location2 are required'
      });
    }

    const comparison = neighborhood.compareNeighborhoods(location1, location2);

    if (comparison.error) {
      return res.status(404).json({
        success: false,
        error: comparison.error
      });
    }

    res.json({
      success: true,
      data: comparison
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/neighborhood/nearby-properties
 * Find properties near a location with good neighborhood score
 * 
 * Query Parameters:
 * - location: Base location (required)
 * - radius: Search radius in km (default 5)
 * - minScore: Minimum neighborhood score (default 4.0)
 */
router.get('/nearby-properties', (req, res) => {
  try {
    const { location, radius = 5, minScore = 4.0 } = req.query;

    if (!location) {
      return res.status(400).json({
        success: false,
        error: 'Location parameter is required'
      });
    }

    const score = neighborhood.calculateNeighborhoodScore(location);

    if (score.error) {
      return res.status(404).json({
        success: false,
        error: score.error
      });
    }

    res.json({
      success: true,
      location,
      searchRadius: `${radius}km`,
      minNeighborhoodScore: minScore,
      baseLocationScore: score.overallScore,
      message: 'Use this with the properties search endpoint to find matching properties'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
