/**
 * RERA Verification Utility
 * Verifies Real Estate Regulatory Authority registration and compliance
 */

/**
 * Mock RERA database - in production, this would call actual RERA API
 */
const reraDatabase = {
  'RERA/CH/P-123/456': {
    reraNumber: 'RERA/CH/P-123/456',
    state: 'Punjab',
    projectName: 'Luxury 3 BHK Apartment',
    developer: 'Premium Homes Ltd',
    registrationDate: '2023-01-15',
    expiryDate: '2026-01-14',
    status: 'Active',
    address: 'Sector 22, Chandigarh',
    totalUnits: 120,
    completionDate: '2024-06-30',
    compliant: true,
    complaints: 0,
    violations: []
  },
  'RERA/LU/P-789/012': {
    reraNumber: 'RERA/LU/P-789/012',
    state: 'Punjab',
    projectName: 'Model Town Residency',
    developer: 'Urban Developers',
    registrationDate: '2022-06-20',
    expiryDate: '2025-06-19',
    status: 'Active',
    address: 'Model Town, Ludhiana',
    totalUnits: 80,
    completionDate: '2023-12-31',
    compliant: true,
    complaints: 0,
    violations: []
  },
  'RERA/MO/P-345/678': {
    reraNumber: 'RERA/MO/P-345/678',
    state: 'Punjab',
    projectName: 'Aerocity Premium Villa',
    developer: 'Luxury Constructions',
    registrationDate: '2023-03-10',
    expiryDate: '2026-03-09',
    status: 'Active',
    address: 'Aerocity, Mohali',
    totalUnits: 45,
    completionDate: '2025-03-31',
    compliant: true,
    complaints: 1,
    violations: []
  }
};

/**
 * Verify RERA registration
 * 
 * @param {string} reraNumber - RERA registration number
 * @returns {object} RERA verification result
 */
function verifyRERA(reraNumber) {
  if (!reraNumber) {
    return {
      found: false,
      message: 'RERA number not provided'
    };
  }

  const record = reraDatabase[reraNumber.toUpperCase()];

  if (!record) {
    return {
      found: false,
      reraNumber,
      message: 'RERA registration not found. Please verify the number.',
      recommendation: 'Property may not be registered or number is incorrect'
    };
  }

  // Check if registration is still valid
  const expiryDate = new Date(record.expiryDate);
  const today = new Date();
  const isValid = today < expiryDate;

  return {
    found: true,
    ...record,
    isValid,
    daysToExpiry: Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24)),
    riskLevel: record.complaints > 2 ? 'HIGH' : record.complaints > 0 ? 'MEDIUM' : 'LOW'
  };
}

/**
 * Check developer compliance
 * 
 * @param {string} developerName - Developer name
 * @returns {object} Compliance status
 */
function checkDeveloperCompliance(developerName) {
  const developerComplaints = {
    'Premium Homes Ltd': { totalProjects: 15, complaintsClosed: 2, complaintsOpen: 0 },
    'Urban Developers': { totalProjects: 8, complaintsClosed: 1, complaintsOpen: 0 },
    'Luxury Constructions': { totalProjects: 5, complaintsClosed: 0, complaintsOpen: 1 }
  };

  const developer = developerComplaints[developerName];

  if (!developer) {
    return {
      found: false,
      developerName,
      message: 'Developer record not found in RERA database'
    };
  }

  const complaintRatio = developer.complaintsOpen + developer.complaintsClosed / developer.totalProjects;
  const trustScore = Math.max(0, 100 - (complaintRatio * 100));

  return {
    found: true,
    developerName,
    ...developer,
    complaintRatio,
    trustScore: Math.round(trustScore),
    recommendation: trustScore > 80 ? 'Good' : trustScore > 60 ? 'Fair' : 'Poor'
  };
}

/**
 * Validate all regulatory requirements
 * 
 * @param {string} reraNumber - RERA number
 * @param {string} developerName - Developer name
 * @returns {object} Complete regulatory validation
 */
function validateRegulatory(reraNumber, developerName) {
  const reraCheck = verifyRERA(reraNumber);
  const devCompliance = checkDeveloperCompliance(developerName);

  const overallCompliant = 
    reraCheck.found && 
    reraCheck.isValid && 
    devCompliance.found &&
    devCompliance.trustScore > 60;

  return {
    reraVerification: reraCheck,
    developerCompliance: devCompliance,
    overallCompliant,
    overallRiskLevel: !overallCompliant ? 'HIGH' : 
                      reraCheck.riskLevel === 'HIGH' || devCompliance.trustScore < 70 ? 'MEDIUM' : 'LOW',
    recommendations: generateRecommendations(reraCheck, devCompliance)
  };
}

/**
 * Generate recommendations based on compliance
 * 
 * @param {object} reraCheck - RERA check result
 * @param {object} devCompliance - Developer compliance
 * @returns {array} Recommendations
 */
function generateRecommendations(reraCheck, devCompliance) {
  const recommendations = [];

  if (!reraCheck.found) {
    recommendations.push('⚠️ Property is not RERA registered. Verify with seller before proceeding.');
  }

  if (reraCheck.found && !reraCheck.isValid) {
    recommendations.push('⚠️ RERA registration has expired. Request updated registration from seller.');
  }

  if (reraCheck.found && reraCheck.daysToExpiry < 365) {
    recommendations.push(`ℹ️ RERA registration expires in ${reraCheck.daysToExpiry} days. Ensure renewal.`);
  }

  if (devCompliance.found && devCompliance.trustScore < 70) {
    recommendations.push(`⚠️ Developer has ${devCompliance.complaintsOpen} open complaints. Consider alternative properties.`);
  }

  if (!recommendations.length) {
    recommendations.push('✓ Property appears to be legally compliant. Safe to proceed.');
  }

  return recommendations;
}

module.exports = {
  verifyRERA,
  checkDeveloperCompliance,
  validateRegulatory,
  generateRecommendations
};
