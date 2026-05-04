/**
 * EMI Calculator Utility
 * Calculates Equated Monthly Instalments for home loans
 */

/**
 * Calculate EMI (Equated Monthly Instalment)
 * Formula: EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
 * 
 * @param {number} principal - Loan amount
 * @param {number} annualRate - Annual interest rate (%)
 * @param {number} tenureYears - Loan tenure in years
 * @returns {object} EMI details
 */
function calculateEMI(principal, annualRate, tenureYears) {
  if (!principal || !annualRate || !tenureYears) {
    throw new Error('Principal, annual rate, and tenure are required');
  }

  const monthlyRate = annualRate / 100 / 12;
  const numberOfMonths = tenureYears * 12;

  // Handle edge case where rate is 0
  if (monthlyRate === 0) {
    return {
      emi: Math.round(principal / numberOfMonths),
      totalPayment: principal,
      totalInterest: 0,
      principal,
      annualRate,
      tenureYears
    };
  }

  const numerator = principal * monthlyRate * Math.pow(1 + monthlyRate, numberOfMonths);
  const denominator = Math.pow(1 + monthlyRate, numberOfMonths) - 1;
  const emi = Math.ceil(numerator / denominator);

  const totalPayment = emi * numberOfMonths;
  const totalInterest = totalPayment - principal;

  return {
    emi,
    totalPayment,
    totalInterest,
    principal,
    annualRate,
    tenureYears,
    months: numberOfMonths
  };
}

/**
 * Get EMI for different banks with their current rates
 * 
 * @param {number} principal - Loan amount
 * @param {number} tenureYears - Loan tenure in years
 * @param {object} bankRates - Bank interest rates
 * @returns {object} EMI for each bank
 */
function getEMIByBank(principal, tenureYears, bankRates) {
  const banks = {
    SBI: bankRates.sbi || 7.3,
    HDFC: bankRates.hdfc || 7.2,
    ICICI: bankRates.icici || 7.5,
    Axis: bankRates.axis || 7.4
  };

  const results = {};
  for (const [bank, rate] of Object.entries(banks)) {
    results[bank] = {
      bank,
      rate,
      ...calculateEMI(principal, rate, tenureYears)
    };
  }

  return results;
}

/**
 * Calculate down payment needed
 * 
 * @param {number} propertyPrice - Property price
 * @param {number} downPaymentPercent - Down payment percentage (default 20%)
 * @returns {object} Down payment details
 */
function calculateDownPayment(propertyPrice, downPaymentPercent = 20) {
  const downPayment = Math.ceil(propertyPrice * (downPaymentPercent / 100));
  const loanAmount = propertyPrice - downPayment;

  return {
    propertyPrice,
    downPaymentPercent,
    downPayment,
    loanAmount,
    downPaymentRecommended: 20
  };
}

/**
 * Calculate affordability - maximum property price based on income
 * Using standard rule: EMI should not exceed 40% of monthly income
 * 
 * @param {number} monthlyIncome - Monthly household income
 * @param {number} annualRate - Annual interest rate
 * @param {number} tenureYears - Loan tenure
 * @returns {object} Affordability details
 */
function calculateAffordability(monthlyIncome, annualRate = 7.5, tenureYears = 20) {
  const maxEMI = monthlyIncome * 0.4; // EMI should be max 40% of income

  // Reverse calculate the loan amount from EMI
  const monthlyRate = annualRate / 100 / 12;
  const numberOfMonths = tenureYears * 12;

  if (monthlyRate === 0) {
    const loanAmount = maxEMI * numberOfMonths;
    const propertyPrice = loanAmount / 0.8; // Assuming 20% down payment
    return {
      monthlyIncome,
      maxEMI,
      maxLoanAmount: loanAmount,
      maxPropertyPrice: Math.floor(propertyPrice),
      downPaymentNeeded: Math.ceil(propertyPrice * 0.2),
      annualRate,
      tenureYears
    };
  }

  const factor = (Math.pow(1 + monthlyRate, numberOfMonths) - 1) / 
                 (monthlyRate * Math.pow(1 + monthlyRate, numberOfMonths));
  const loanAmount = Math.floor(maxEMI * factor);
  const propertyPrice = loanAmount / 0.8; // Assuming 20% down payment

  return {
    monthlyIncome,
    maxEMI,
    maxLoanAmount: loanAmount,
    maxPropertyPrice: Math.floor(propertyPrice),
    downPaymentNeeded: Math.ceil(propertyPrice * 0.2),
    annualRate,
    tenureYears
  };
}

module.exports = {
  calculateEMI,
  getEMIByBank,
  calculateDownPayment,
  calculateAffordability
};
