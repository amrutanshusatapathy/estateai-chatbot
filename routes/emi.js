/**
 * EMI Calculator Routes
 * Endpoints for EMI and loan calculation
 */

const express = require('express');
const router = express.Router();
const emiCalc = require('../utils/emiCalculator');

/**
 * POST /api/emi/calculate
 * Calculate EMI for given loan amount
 * 
 * Body Parameters:
 * - principal: Loan amount (required)
 * - annualRate: Annual interest rate % (required)
 * - tenureYears: Loan tenure in years (required, default 20)
 */
router.post('/calculate', (req, res) => {
  try {
    const { principal, annualRate, tenureYears = 20 } = req.body;

    if (!principal || annualRate === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Principal and annual rate are required'
      });
    }

    const emi = emiCalc.calculateEMI(principal, annualRate, tenureYears);

    res.json({
      success: true,
      data: {
        ...emi,
        monthlyEMI: emi.emi,
        formattedEMI: `₹${emi.emi.toLocaleString('en-IN')}`,
        formattedTotal: `₹${emi.totalPayment.toLocaleString('en-IN')}`,
        formattedInterest: `₹${emi.totalInterest.toLocaleString('en-IN')}`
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
 * POST /api/emi/compare-banks
 * Get EMI comparison across different banks
 * 
 * Body Parameters:
 * - principal: Loan amount (required)
 * - tenureYears: Loan tenure in years (default 20)
 */
router.post('/compare-banks', (req, res) => {
  try {
    const { principal, tenureYears = 20 } = req.body;

    if (!principal) {
      return res.status(400).json({
        success: false,
        error: 'Principal amount is required'
      });
    }

    const bankRates = {
      sbi: parseFloat(process.env.BANK_RATE_SBI) || 7.3,
      hdfc: parseFloat(process.env.BANK_RATE_HDFC) || 7.2,
      icici: parseFloat(process.env.BANK_RATE_ICICI) || 7.5
    };

    const comparison = emiCalc.getEMIByBank(principal, tenureYears, bankRates);

    // Format output
    const formatted = {};
    for (const [bank, data] of Object.entries(comparison)) {
      formatted[bank] = {
        ...data,
        monthlyEMI: `₹${data.emi.toLocaleString('en-IN')}`,
        totalPayment: `₹${data.totalPayment.toLocaleString('en-IN')}`,
        totalInterest: `₹${data.totalInterest.toLocaleString('en-IN')}`
      };
    }

    // Recommend best option
    const bestBank = Object.entries(comparison).reduce((a, b) => 
      a[1].emi < b[1].emi ? a : b
    );

    res.json({
      success: true,
      data: formatted,
      recommendation: `${bestBank[0]} offers the best EMI of ₹${bestBank[1].emi.toLocaleString('en-IN')}/month`,
      principal,
      tenureYears
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/emi/down-payment
 * Calculate down payment details
 * 
 * Body Parameters:
 * - propertyPrice: Property price (required)
 * - downPaymentPercent: Down payment percentage (default 20)
 */
router.post('/down-payment', (req, res) => {
  try {
    const { propertyPrice, downPaymentPercent = 20 } = req.body;

    if (!propertyPrice) {
      return res.status(400).json({
        success: false,
        error: 'Property price is required'
      });
    }

    const payment = emiCalc.calculateDownPayment(propertyPrice, downPaymentPercent);

    res.json({
      success: true,
      data: {
        ...payment,
        propertyPrice: `₹${payment.propertyPrice.toLocaleString('en-IN')}`,
        downPayment: `₹${payment.downPayment.toLocaleString('en-IN')}`,
        loanAmount: `₹${payment.loanAmount.toLocaleString('en-IN')}`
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
 * POST /api/emi/affordability
 * Calculate maximum affordable property price
 * 
 * Body Parameters:
 * - monthlyIncome: Monthly household income (required)
 * - annualRate: Annual interest rate % (default 7.5)
 * - tenureYears: Loan tenure in years (default 20)
 */
router.post('/affordability', (req, res) => {
  try {
    const { monthlyIncome, annualRate = 7.5, tenureYears = 20 } = req.body;

    if (!monthlyIncome) {
      return res.status(400).json({
        success: false,
        error: 'Monthly income is required'
      });
    }

    const affordability = emiCalc.calculateAffordability(monthlyIncome, annualRate, tenureYears);

    res.json({
      success: true,
      data: {
        ...affordability,
        monthlyIncome: `₹${affordability.monthlyIncome.toLocaleString('en-IN')}`,
        maxEMI: `₹${affordability.maxEMI.toLocaleString('en-IN')}`,
        maxLoanAmount: `₹${affordability.maxLoanAmount.toLocaleString('en-IN')}`,
        maxPropertyPrice: `₹${affordability.maxPropertyPrice.toLocaleString('en-IN')}`,
        downPaymentNeeded: `₹${affordability.downPaymentNeeded.toLocaleString('en-IN')}`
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
 * GET /api/emi/rates
 * Get current bank interest rates
 */
router.get('/rates', (req, res) => {
  res.json({
    success: true,
    data: {
      SBI: parseFloat(process.env.BANK_RATE_SBI) || 7.3,
      HDFC: parseFloat(process.env.BANK_RATE_HDFC) || 7.2,
      ICICI: parseFloat(process.env.BANK_RATE_ICICI) || 7.5
    },
    lastUpdated: new Date(),
    note: 'Rates are indicative and subject to change. Contact banks for latest rates.'
  });
});

module.exports = router;
