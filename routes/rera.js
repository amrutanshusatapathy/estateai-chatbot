/**
 * RERA Verification Routes
 * Endpoints for regulatory compliance checking
 */

const express = require('express');
const router = express.Router();
const rera = require('../utils/reraVerification');

/**
 * GET /api/rera/verify/:reraNumber
 * Verify RERA registration number
 * 
 * Parameters:
 * - reraNumber: RERA registration number (e.g., RERA/CH/P-123/456)
 */
router.get('/verify/:reraNumber', (req, res) => {
  try {
    const result = rera.verifyRERA(req.params.reraNumber);

    if (!result.found) {
      return res.status(404).json({
        success: false,
        ...result
      });
    }

    res.json({
      success: true,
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
 * GET /api/rera/developer/:developerName
 * Check developer compliance record
 * 
 * Parameters:
 * - developerName: Developer/builder name
 */
router.get('/developer/:developerName', (req, res) => {
  try {
    const result = rera.checkDeveloperCompliance(decodeURIComponent(req.params.developerName));

    if (!result.found) {
      return res.status(404).json({
        success: false,
        ...result
      });
    }

    res.json({
      success: true,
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
 * POST /api/rera/validate
 * Complete regulatory validation for a property
 * 
 * Body Parameters:
 * - reraNumber: RERA registration number (required)
 * - developerName: Developer name (required)
 * - propertyTitle: Property name (optional, for reference)
 */
router.post('/validate', (req, res) => {
  try {
    const { reraNumber, developerName, propertyTitle } = req.body;

    if (!reraNumber || !developerName) {
      return res.status(400).json({
        success: false,
        error: 'RERA number and developer name are required'
      });
    }

    const validation = rera.validateRegulatory(reraNumber, developerName);

    res.json({
      success: true,
      propertyTitle: propertyTitle || 'Property',
      data: validation,
      compliance: {
        isCompliant: validation.overallCompliant,
        riskLevel: validation.overallRiskLevel,
        safe: validation.overallRiskLevel === 'LOW'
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
 * GET /api/rera/compliance-report/:reraNumber
 * Generate compliance report for RERA number
 * 
 * Parameters:
 * - reraNumber: RERA registration number
 */
router.get('/compliance-report/:reraNumber', (req, res) => {
  try {
    const reraNumber = req.params.reraNumber;
    const verification = rera.verifyRERA(reraNumber);

    if (!verification.found) {
      return res.status(404).json({
        success: false,
        error: 'RERA record not found'
      });
    }

    // Generate detailed report
    const report = {
      reraNumber,
      registrationStatus: verification.status,
      isValid: verification.isValid,
      validUntil: verification.expiryDate,
      daysToExpiry: verification.daysToExpiry,
      project: {
        name: verification.projectName,
        developer: verification.developer,
        address: verification.address,
        totalUnits: verification.totalUnits,
        estimatedCompletion: verification.completionDate
      },
      compliance: {
        compliant: verification.compliant,
        complaints: verification.complaints,
        violations: verification.violations.length > 0 ? verification.violations : 'None',
        trustLevel: verification.riskLevel === 'LOW' ? 'High' : verification.riskLevel === 'MEDIUM' ? 'Medium' : 'Low'
      },
      recommendations: rera.generateRecommendations(verification, {}),
      reportGeneratedAt: new Date().toISOString()
    };

    res.json({
      success: true,
      data: report
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/rera/red-flags
 * Check for red flags in a property listing
 * 
 * Body Parameters:
 * - reraNumber: RERA registration number
 * - developerName: Developer name
 * - propertyPrice: Asking price
 * - marketPrice: Current market price (optional)
 */
router.post('/red-flags', (req, res) => {
  try {
    const { reraNumber, developerName, propertyPrice, marketPrice } = req.body;

    const redFlags = [];
    const validation = rera.validateRegulatory(reraNumber, developerName);

    // Check regulatory compliance
    if (!validation.reraVerification.found) {
      redFlags.push({
        severity: 'CRITICAL',
        message: 'RERA registration not found',
        action: 'Verify with seller immediately'
      });
    }

    if (validation.reraVerification.found && !validation.reraVerification.isValid) {
      redFlags.push({
        severity: 'CRITICAL',
        message: 'RERA registration has expired',
        action: 'Do not proceed without valid registration'
      });
    }

    // Check developer complaints
    if (validation.developerCompliance.found && validation.developerCompliance.complaintsOpen > 0) {
      redFlags.push({
        severity: 'HIGH',
        message: `Developer has ${validation.developerCompliance.complaintsOpen} open complaints`,
        action: 'Investigate the nature of complaints'
      });
    }

    // Check price anomaly
    if (marketPrice && propertyPrice) {
      const priceRatio = propertyPrice / marketPrice;
      if (priceRatio > 1.25) {
        redFlags.push({
          severity: 'MEDIUM',
          message: 'Property price is 25% above market rate',
          action: 'Negotiate or compare with similar properties'
        });
      }
    }

    res.json({
      success: true,
      hasRedFlags: redFlags.length > 0,
      redFlagCount: redFlags.length,
      data: redFlags,
      overallRiskLevel: redFlags.length === 0 ? 'LOW' : 
                        redFlags.some(f => f.severity === 'CRITICAL') ? 'CRITICAL' :
                        redFlags.some(f => f.severity === 'HIGH') ? 'HIGH' : 'MEDIUM'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
