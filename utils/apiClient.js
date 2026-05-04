/**
 * EstateAI API Client
 * Frontend-friendly utility for interacting with EstateAI backend
 * 
 * Usage: Include this in your HTML/frontend project
 */

class EstateAIApiClient {
  constructor(baseURL = 'http://localhost:3001') {
    this.baseURL = baseURL;
    this.apiEndpoint = `${baseURL}/api`;
    this.authToken = localStorage.getItem('estateai_token') || null;
  }

  // ═══════════════════════════════════════════════════════════
  // PROPERTY METHODS
  // ═══════════════════════════════════════════════════════════

  /**
   * Search properties with natural language
   * 
   * @param {string} query - Natural language query (e.g., "3 BHK under 80 lakhs in Chandigarh")
   * @returns {Promise<Array>} Array of matching properties
   */
  async searchProperties(query) {
    try {
      const response = await fetch(
        `${this.apiEndpoint}/properties/search?query=${encodeURIComponent(query)}`,
        { method: 'GET', headers: { 'Content-Type': 'application/json' } }
      );
      const data = await response.json();
      return data.success ? data.data : [];
    } catch (error) {
      console.error('Search properties error:', error);
      return [];
    }
  }

  /**
   * Get all properties with filters
   * 
   * @param {Object} filters - Filter object {city, bedrooms, minPrice, maxPrice, type}
   * @returns {Promise<Object>} Properties data and pagination
   */
  async getProperties(filters = {}) {
    try {
      const queryString = new URLSearchParams(filters).toString();
      const response = await fetch(
        `${this.apiEndpoint}/properties?${queryString}`,
        { method: 'GET', headers: { 'Content-Type': 'application/json' } }
      );
      const data = await response.json();
      return data.success ? { properties: data.data, pagination: data.pagination } : {};
    } catch (error) {
      console.error('Get properties error:', error);
      return {};
    }
  }

  /**
   * Get single property details
   * 
   * @param {string} propertyId - Property ID
   * @returns {Promise<Object>} Property details
   */
  async getPropertyDetails(propertyId) {
    try {
      const response = await fetch(
        `${this.apiEndpoint}/properties/${propertyId}`,
        { method: 'GET', headers: { 'Content-Type': 'application/json' } }
      );
      const data = await response.json();
      return data.success ? data.data : null;
    } catch (error) {
      console.error('Get property details error:', error);
      return null;
    }
  }

  /**
   * Get featured properties
   * 
   * @param {number} limit - Number of properties to fetch (default 5)
   * @returns {Promise<Array>} Featured properties
   */
  async getFeaturedProperties(limit = 5) {
    try {
      const response = await fetch(
        `${this.apiEndpoint}/properties/featured/top?limit=${limit}`,
        { method: 'GET', headers: { 'Content-Type': 'application/json' } }
      );
      const data = await response.json();
      return data.success ? data.data : [];
    } catch (error) {
      console.error('Get featured properties error:', error);
      return [];
    }
  }

  // ═══════════════════════════════════════════════════════════
  // EMI CALCULATOR METHODS
  // ═══════════════════════════════════════════════════════════

  /**
   * Calculate EMI
   * 
   * @param {number} principal - Loan amount
   * @param {number} annualRate - Annual interest rate
   * @param {number} tenureYears - Tenure in years
   * @returns {Promise<Object>} EMI calculation result
   */
  async calculateEMI(principal, annualRate, tenureYears = 20) {
    try {
      const response = await fetch(`${this.apiEndpoint}/emi/calculate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ principal, annualRate, tenureYears })
      });
      const data = await response.json();
      return data.success ? data.data : null;
    } catch (error) {
      console.error('Calculate EMI error:', error);
      return null;
    }
  }

  /**
   * Compare EMI across different banks
   * 
   * @param {number} principal - Loan amount
   * @param {number} tenureYears - Tenure in years
   * @returns {Promise<Object>} Bank comparison
   */
  async compareEMIByBanks(principal, tenureYears = 20) {
    try {
      const response = await fetch(`${this.apiEndpoint}/emi/compare-banks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ principal, tenureYears })
      });
      const data = await response.json();
      return data.success ? data.data : null;
    } catch (error) {
      console.error('Compare banks error:', error);
      return null;
    }
  }

  /**
   * Calculate affordability based on income
   * 
   * @param {number} monthlyIncome - Monthly household income
   * @param {number} annualRate - Annual interest rate
   * @param {number} tenureYears - Tenure in years
   * @returns {Promise<Object>} Affordability analysis
   */
  async calculateAffordability(monthlyIncome, annualRate = 7.5, tenureYears = 20) {
    try {
      const response = await fetch(`${this.apiEndpoint}/emi/affordability`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ monthlyIncome, annualRate, tenureYears })
      });
      const data = await response.json();
      return data.success ? data.data : null;
    } catch (error) {
      console.error('Calculate affordability error:', error);
      return null;
    }
  }

  // ═══════════════════════════════════════════════════════════
  // NEIGHBORHOOD METHODS
  // ═══════════════════════════════════════════════════════════

  /**
   * Get neighborhood information
   * 
   * @param {string} location - Location address
   * @returns {Promise<Object>} Neighborhood details
   */
  async getNeighborhoodInfo(location) {
    try {
      const response = await fetch(
        `${this.apiEndpoint}/neighborhood/${encodeURIComponent(location)}`,
        { method: 'GET', headers: { 'Content-Type': 'application/json' } }
      );
      const data = await response.json();
      return data.success ? data.data : null;
    } catch (error) {
      console.error('Get neighborhood info error:', error);
      return null;
    }
  }

  /**
   * Get amenities by category
   * 
   * @param {string} location - Location address
   * @param {string} category - Amenity category (schools, hospitals, shopping, etc)
   * @returns {Promise<Array>} Array of amenities
   */
  async getAmenitiesByCategory(location, category) {
    try {
      const response = await fetch(
        `${this.apiEndpoint}/neighborhood/${encodeURIComponent(location)}/amenities/${category}`,
        { method: 'GET', headers: { 'Content-Type': 'application/json' } }
      );
      const data = await response.json();
      return data.success ? data.data : [];
    } catch (error) {
      console.error('Get amenities error:', error);
      return [];
    }
  }

  /**
   * Get neighborhood score
   * 
   * @param {string} location - Location address
   * @returns {Promise<Object>} Neighborhood score breakdown
   */
  async getNeighborhoodScore(location) {
    try {
      const response = await fetch(
        `${this.apiEndpoint}/neighborhood/${encodeURIComponent(location)}/score`,
        { method: 'GET', headers: { 'Content-Type': 'application/json' } }
      );
      const data = await response.json();
      return data.success ? data.data : null;
    } catch (error) {
      console.error('Get neighborhood score error:', error);
      return null;
    }
  }

  /**
   * Compare two neighborhoods
   * 
   * @param {string} location1 - First location
   * @param {string} location2 - Second location
   * @returns {Promise<Object>} Comparison results
   */
  async compareNeighborhoods(location1, location2) {
    try {
      const response = await fetch(`${this.apiEndpoint}/neighborhood/compare`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ location1, location2 })
      });
      const data = await response.json();
      return data.success ? data.data : null;
    } catch (error) {
      console.error('Compare neighborhoods error:', error);
      return null;
    }
  }

  // ═══════════════════════════════════════════════════════════
  // RERA VERIFICATION METHODS
  // ═══════════════════════════════════════════════════════════

  /**
   * Verify RERA registration
   * 
   * @param {string} reraNumber - RERA registration number
   * @returns {Promise<Object>} RERA verification result
   */
  async verifyRERA(reraNumber) {
    try {
      const response = await fetch(
        `${this.apiEndpoint}/rera/verify/${encodeURIComponent(reraNumber)}`,
        { method: 'GET', headers: { 'Content-Type': 'application/json' } }
      );
      const data = await response.json();
      return data.success ? data.data : null;
    } catch (error) {
      console.error('Verify RERA error:', error);
      return null;
    }
  }

  /**
   * Check developer compliance
   * 
   * @param {string} developerName - Developer name
   * @returns {Promise<Object>} Developer compliance info
   */
  async checkDeveloperCompliance(developerName) {
    try {
      const response = await fetch(
        `${this.apiEndpoint}/rera/developer/${encodeURIComponent(developerName)}`,
        { method: 'GET', headers: { 'Content-Type': 'application/json' } }
      );
      const data = await response.json();
      return data.success ? data.data : null;
    } catch (error) {
      console.error('Check developer compliance error:', error);
      return null;
    }
  }

  /**
   * Validate property regulatory compliance
   * 
   * @param {string} reraNumber - RERA number
   * @param {string} developerName - Developer name
   * @returns {Promise<Object>} Complete validation result
   */
  async validateCompliance(reraNumber, developerName) {
    try {
      const response = await fetch(`${this.apiEndpoint}/rera/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reraNumber, developerName })
      });
      const data = await response.json();
      return data.success ? data.data : null;
    } catch (error) {
      console.error('Validate compliance error:', error);
      return null;
    }
  }

  // ═══════════════════════════════════════════════════════════
  // VISIT SCHEDULING METHODS
  // ═══════════════════════════════════════════════════════════

  /**
   * Schedule a property visit
   * 
   * @param {Object} visitData - Visit details
   * @returns {Promise<Object>} Scheduled visit confirmation
   */
  async scheduleVisit(visitData) {
    try {
      const response = await fetch(`${this.apiEndpoint}/visits/schedule`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(visitData)
      });
      const data = await response.json();
      return data.success ? data.data : null;
    } catch (error) {
      console.error('Schedule visit error:', error);
      return null;
    }
  }

  /**
   * Get available visit slots
   * 
   * @param {string} propertyId - Property ID
   * @param {string} date - Date in YYYY-MM-DD format
   * @returns {Promise<Array>} Available time slots
   */
  async getAvailableSlots(propertyId, date) {
    try {
      const response = await fetch(
        `${this.apiEndpoint}/visits/availability/${propertyId}?date=${date}`,
        { method: 'GET', headers: { 'Content-Type': 'application/json' } }
      );
      const data = await response.json();
      return data.success ? data.availableSlots : [];
    } catch (error) {
      console.error('Get available slots error:', error);
      return [];
    }
  }

  /**
   * Cancel a visit
   * 
   * @param {string} visitId - Visit ID
   * @param {string} reason - Cancellation reason
   * @returns {Promise<Object>} Cancellation confirmation
   */
  async cancelVisit(visitId, reason = '') {
    try {
      const response = await fetch(`${this.apiEndpoint}/visits/${visitId}/cancel`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cancelReason: reason })
      });
      const data = await response.json();
      return data.success ? data.data : null;
    } catch (error) {
      console.error('Cancel visit error:', error);
      return null;
    }
  }

  // ═══════════════════════════════════════════════════════════
  // USER METHODS
  // ═══════════════════════════════════════════════════════════

  /**
   * Register new user
   * 
   * @param {Object} userData - User registration data
   * @returns {Promise<Object>} User registration result
   */
  async registerUser(userData) {
    try {
      const response = await fetch(`${this.apiEndpoint}/users/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      const data = await response.json();
      return data.success ? data.data : null;
    } catch (error) {
      console.error('Register user error:', error);
      return null;
    }
  }

  /**
   * Login user
   * 
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<Object>} Login result with token
   */
  async loginUser(email, password) {
    try {
      const response = await fetch(`${this.apiEndpoint}/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      if (data.success) {
        this.authToken = data.data.token;
        localStorage.setItem('estateai_token', this.authToken);
        return data.data;
      }
      return null;
    } catch (error) {
      console.error('Login user error:', error);
      return null;
    }
  }

  /**
   * Logout user
   */
  logoutUser() {
    this.authToken = null;
    localStorage.removeItem('estateai_token');
  }

  /**
   * Get user profile
   * 
   * @param {string} userId - User ID
   * @returns {Promise<Object>} User profile data
   */
  async getUserProfile(userId) {
    try {
      const response = await fetch(`${this.apiEndpoint}/users/${userId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.authToken}`
        }
      });
      const data = await response.json();
      return data.success ? data.data : null;
    } catch (error) {
      console.error('Get user profile error:', error);
      return null;
    }
  }

  /**
   * Save property to wishlist
   * 
   * @param {string} userId - User ID
   * @param {string} propertyId - Property ID
   * @returns {Promise<boolean>} Success status
   */
  async savePropertyToWishlist(userId, propertyId) {
    try {
      const response = await fetch(`${this.apiEndpoint}/users/${userId}/saved-properties`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.authToken}`
        },
        body: JSON.stringify({ propertyId })
      });
      const data = await response.json();
      return data.success;
    } catch (error) {
      console.error('Save property error:', error);
      return false;
    }
  }

  // ═══════════════════════════════════════════════════════════
  // WEBHOOK/WATSON METHODS
  // ═══════════════════════════════════════════════════════════

  /**
   * Send query to Watson via webhook
   * 
   * @param {string} query - User query/text
   * @returns {Promise<Object>} Watson response
   */
  async sendToWatson(query) {
    try {
      const response = await fetch(`${this.baseURL}/api/webhook/watson`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: { text: query },
          context: {}
        })
      });
      const data = await response.json();
      return data.success ? data.output : null;
    } catch (error) {
      console.error('Send to Watson error:', error);
      return null;
    }
  }
}

// Export for use in Node/modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = EstateAIApiClient;
}
