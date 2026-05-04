/**
 * Neighborhood Information Utility
 * Provides information about nearby amenities and infrastructure
 */

/**
 * Mock neighborhood data database
 */
const neighborhoodDatabase = {
  'Sector 22, Chandigarh': {
    location: 'Sector 22, Chandigarh',
    rating: 4.6,
    population: 'Medium-High',
    trafficLevel: 'Moderate',
    schools: [
      { name: 'DAV Sr. Sec. School', type: 'School', distance: 0.5, rating: 4.7 },
      { name: 'Shivalik Valley School', type: 'School', distance: 1.2, rating: 4.5 }
    ],
    hospitals: [
      { name: 'Max Super Speciality Hospital', type: 'Hospital', distance: 1.8, rating: 4.8 },
      { name: 'Apollo Chandigarh', type: 'Hospital', distance: 2.1, rating: 4.7 }
    ],
    shopping: [
      { name: 'Elante Mall', type: 'Mall', distance: 2.5, rating: 4.6 },
      { name: 'Sector 22 Market', type: 'Market', distance: 0.3, rating: 4.2 }
    ],
    transport: [
      { name: 'Bus Stop', type: 'Public Transport', distance: 0.4, rating: 3.8 },
      { name: 'Railway Station', type: 'Railway', distance: 5.2, rating: 4.1 }
    ],
    parks: [
      { name: 'Leisure Valley Park', type: 'Park', distance: 1.2, rating: 4.4 },
      { name: 'Rose Garden', type: 'Park', distance: 3.5, rating: 4.3 }
    ],
    restaurants: [
      { name: 'Punjab Grill', type: 'Restaurant', distance: 0.8, rating: 4.5 },
      { name: 'Hakka Street', type: 'Restaurant', distance: 1.1, rating: 4.3 }
    ]
  },
  'Model Town, Ludhiana': {
    location: 'Model Town, Ludhiana',
    rating: 4.3,
    population: 'Medium',
    trafficLevel: 'Moderate-High',
    schools: [
      { name: 'St. Augustine Senior Secondary School', type: 'School', distance: 0.6, rating: 4.6 },
      { name: 'Sacred Heart School', type: 'School', distance: 1.5, rating: 4.4 }
    ],
    hospitals: [
      { name: 'Dayanand Medical College Hospital', type: 'Hospital', distance: 2.2, rating: 4.6 },
      { name: 'BRS Hospital', type: 'Hospital', distance: 1.8, rating: 4.4 }
    ],
    shopping: [
      { name: 'Makaan Mall', type: 'Mall', distance: 3.2, rating: 4.3 },
      { name: 'Model Town Market', type: 'Market', distance: 0.4, rating: 3.9 }
    ],
    transport: [
      { name: 'Bus Stop', type: 'Public Transport', distance: 0.5, rating: 3.7 },
      { name: 'Auto Stand', type: 'Auto Rickshaw', distance: 0.3, rating: 3.8 }
    ],
    parks: [
      { name: 'Bajwada Park', type: 'Park', distance: 0.8, rating: 4.1 },
      { name: 'Central Garden', type: 'Park', distance: 2.5, rating: 4.0 }
    ],
    restaurants: [
      { name: 'Ludhiana Dhabha', type: 'Restaurant', distance: 0.6, rating: 4.4 },
      { name: 'Chinese Emperor', type: 'Restaurant', distance: 1.3, rating: 4.2 }
    ]
  },
  'Aerocity, Mohali': {
    location: 'Aerocity, Mohali',
    rating: 4.8,
    population: 'Medium',
    trafficLevel: 'Low',
    schools: [
      { name: 'Shivalik Public School', type: 'School', distance: 1.2, rating: 4.7 },
      { name: 'Cambridge School', type: 'School', distance: 0.9, rating: 4.8 }
    ],
    hospitals: [
      { name: 'Fortis Hospital Mohali', type: 'Hospital', distance: 2.5, rating: 4.8 },
      { name: 'Ivy Hospital', type: 'Hospital', distance: 1.5, rating: 4.6 }
    ],
    shopping: [
      { name: 'Bestech Square', type: 'Mall', distance: 1.8, rating: 4.7 },
      { name: 'Domain Mall', type: 'Mall', distance: 2.2, rating: 4.6 }
    ],
    transport: [
      { name: 'Airport Link Road', type: 'Highway', distance: 0.5, rating: 4.5 },
      { name: 'Mohali Chandigarh Border', type: 'Transport Hub', distance: 3.2, rating: 4.3 }
    ],
    parks: [
      { name: 'Aerocity Park', type: 'Park', distance: 0.4, rating: 4.6 },
      { name: 'Nature Walk', type: 'Park', distance: 1.5, rating: 4.5 }
    ],
    restaurants: [
      { name: 'Barbeque Nation', type: 'Restaurant', distance: 1.2, rating: 4.6 },
      { name: 'Artisan Bakery', type: 'Restaurant', distance: 0.9, rating: 4.7 }
    ]
  }
};

/**
 * Get neighborhood information for a location
 * 
 * @param {string} location - Location address
 * @returns {object} Neighborhood details
 */
function getNeighborhoodInfo(location) {
  if (!location) {
    return { error: 'Location is required' };
  }

  const neighborhood = neighborhoodDatabase[location];

  if (!neighborhood) {
    return {
      error: 'Neighborhood data not available for this location',
      location,
      suggestion: 'Try searching nearby areas or contact our support team'
    };
  }

  return neighborhood;
}

/**
 * Get specific amenity category
 * 
 * @param {string} location - Location address
 * @param {string} category - Amenity category (schools, hospitals, shopping, etc)
 * @returns {array} Amenities in that category
 */
function getAmenitiesByCategory(location, category) {
  const neighborhood = neighborhoodDatabase[location];

  if (!neighborhood) {
    return [];
  }

  const validCategories = ['schools', 'hospitals', 'shopping', 'transport', 'parks', 'restaurants'];
  if (!validCategories.includes(category.toLowerCase())) {
    return [];
  }

  return neighborhood[category.toLowerCase()] || [];
}

/**
 * Calculate neighborhood score
 * 
 * @param {string} location - Location address
 * @returns {object} Neighborhood scores
 */
function calculateNeighborhoodScore(location) {
  const neighborhood = neighborhoodDatabase[location];

  if (!neighborhood) {
    return { error: 'Neighborhood data not available' };
  }

  const categories = {
    education: Math.round(neighborhood.schools.reduce((a, b) => a + b.rating, 0) / neighborhood.schools.length),
    healthcare: Math.round(neighborhood.hospitals.reduce((a, b) => a + b.rating, 0) / neighborhood.hospitals.length),
    shopping: Math.round(neighborhood.shopping.reduce((a, b) => a + b.rating, 0) / neighborhood.shopping.length),
    transport: Math.round(neighborhood.transport.reduce((a, b) => a + b.rating, 0) / neighborhood.transport.length),
    recreation: Math.round(neighborhood.parks.reduce((a, b) => a + b.rating, 0) / neighborhood.parks.length),
    dining: Math.round(neighborhood.restaurants.reduce((a, b) => a + b.rating, 0) / neighborhood.restaurants.length)
  };

  // Overall score
  const overall = Math.round(
    Object.values(categories).reduce((a, b) => a + b, 0) / Object.keys(categories).length
  );

  return {
    location,
    overallScore: overall,
    categoryScores: categories,
    populationDensity: neighborhood.population,
    traffic: neighborhood.trafficLevel,
    recommendation: generateAreaRecommendation(overall, categories)
  };
}

/**
 * Generate recommendation based on scores
 * 
 * @param {number} overall - Overall score
 * @param {object} categories - Category scores
 * @returns {string} Recommendation text
 */
function generateAreaRecommendation(overall, categories) {
  if (overall >= 4.6) {
    return 'Excellent neighborhood - highly recommended for families and professionals';
  } else if (overall >= 4.3) {
    return 'Good neighborhood with decent amenities - recommended for most buyers';
  } else if (overall >= 4.0) {
    return 'Average neighborhood - has essential amenities but limited options';
  } else {
    return 'Developing neighborhood - minimal amenities, best for investors';
  }
}

/**
 * Compare two neighborhoods
 * 
 * @param {string} location1 - First location
 * @param {string} location2 - Second location
 * @returns {object} Comparison details
 */
function compareNeighborhoods(location1, location2) {
  const score1 = calculateNeighborhoodScore(location1);
  const score2 = calculateNeighborhoodScore(location2);

  if (score1.error || score2.error) {
    return { error: 'One or both locations not found' };
  }

  return {
    location1: {
      name: location1,
      score: score1.overallScore,
      categories: score1.categoryScores
    },
    location2: {
      name: location2,
      score: score2.overallScore,
      categories: score2.categoryScores
    },
    winner: score1.overallScore > score2.overallScore ? location1 : score2.overallScore > score1.overallScore ? location2 : 'Tie',
    difference: Math.abs(score1.overallScore - score2.overallScore).toFixed(1)
  };
}

module.exports = {
  getNeighborhoodInfo,
  getAmenitiesByCategory,
  calculateNeighborhoodScore,
  compareNeighborhoods
};
