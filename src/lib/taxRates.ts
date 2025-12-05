// State income tax rates (approximate flat/effective rates for simplicity)
// These are simplified rates - actual state taxes are often progressive
export const stateTaxRates: Record<string, number> = {
  // No income tax states
  AK: 0, FL: 0, NV: 0, SD: 0, TX: 0, WA: 0, WY: 0, TN: 0, NH: 0,
  // States with income tax (approximate effective rates)
  AL: 0.05, AZ: 0.0259, AR: 0.055, CA: 0.0725, CO: 0.044,
  CT: 0.05, DE: 0.066, GA: 0.055, HI: 0.0825, ID: 0.058,
  IL: 0.0495, IN: 0.0323, IA: 0.06, KS: 0.057, KY: 0.05,
  LA: 0.0425, ME: 0.0715, MD: 0.0575, MA: 0.05, MI: 0.0425,
  MN: 0.0785, MS: 0.05, MO: 0.054, MT: 0.0675, NE: 0.0684,
  NJ: 0.0637, NM: 0.059, NY: 0.0685, NC: 0.0525, ND: 0.029,
  OH: 0.04, OK: 0.05, OR: 0.0975, PA: 0.0307, RI: 0.0599,
  SC: 0.07, UT: 0.0485, VT: 0.086, VA: 0.0575, WV: 0.065,
  WI: 0.0765, DC: 0.085,
};

// State Unemployment Tax (SUTA) rates - these vary by employer history
// Using new employer rates as defaults (approximate)
export const sutaRates: Record<string, number> = {
  AK: 0.01, AL: 0.025, AR: 0.032, AZ: 0.02, CA: 0.034,
  CO: 0.0171, CT: 0.03, DC: 0.027, DE: 0.01, FL: 0.027,
  GA: 0.027, HI: 0.03, IA: 0.01, ID: 0.0126, IL: 0.029,
  IN: 0.025, KS: 0.027, KY: 0.027, LA: 0.01, MA: 0.0174,
  MD: 0.026, ME: 0.0254, MI: 0.027, MN: 0.01, MO: 0.027,
  MS: 0.01, MT: 0.013, NC: 0.01, ND: 0.0107, NE: 0.01,
  NH: 0.025, NJ: 0.0268, NM: 0.01, NV: 0.0275, NY: 0.031,
  OH: 0.027, OK: 0.015, OR: 0.023, PA: 0.036, RI: 0.0195,
  SC: 0.006, SD: 0.01, TN: 0.027, TX: 0.027, UT: 0.011,
  VA: 0.0253, VT: 0.01, WA: 0.027, WI: 0.035, WV: 0.027,
  WY: 0.0127,
};

// SUTA wage bases by state (2024 figures)
export const sutaWageBases: Record<string, number> = {
  AK: 47100, AL: 8000, AR: 7000, AZ: 8000, CA: 7000,
  CO: 17000, CT: 15000, DC: 9000, DE: 10500, FL: 7000,
  GA: 9500, HI: 59100, IA: 36100, ID: 53500, IL: 12960,
  IN: 9500, KS: 14000, KY: 11400, LA: 7700, MA: 15000,
  MD: 8500, ME: 12000, MI: 9500, MN: 42000, MO: 10500,
  MS: 14000, MT: 43000, NC: 31400, ND: 43800, NE: 9000,
  NH: 14000, NJ: 42300, NM: 31200, NV: 40600, NY: 12500,
  OH: 9000, OK: 27000, OR: 52800, PA: 10000, RI: 29200,
  SC: 14000, SD: 15000, TN: 7000, TX: 9000, UT: 48900, // Utah: $48,900
  VA: 8000, VT: 16100, WA: 68500, WI: 14000, WV: 9000,
  WY: 30900,
};

// Federal tax rates - FICA = Social Security + Medicare
export const SOCIAL_SECURITY_RATE = 0.062; // 6.2% for both employee and employer
export const MEDICARE_RATE = 0.0145; // 1.45% for both employee and employer
export const FICA_RATE = SOCIAL_SECURITY_RATE + MEDICARE_RATE; // 7.65% total
export const FEDERAL_INCOME_TAX_RATE = 0.12; // Approximate 12% bracket
export const FUTA_RATE = 0.006; // 0.6% federal unemployment (after credit)
export const FUTA_WAGE_BASE = 7000; // First $7,000 of wages
export const SOCIAL_SECURITY_WAGE_BASE = 168600; // 2024 SS wage base

export function getStateTaxRate(stateCode: string): number {
  const code = stateCode.toUpperCase().trim();
  return stateTaxRates[code] ?? 0.05; // Default to 5% if state not found
}

export function getSUTARate(stateCode: string): number {
  const code = stateCode.toUpperCase().trim();
  return sutaRates[code] ?? 0.027; // Default to 2.7% if state not found
}

export function getSUTAWageBase(stateCode: string): number {
  const code = stateCode.toUpperCase().trim();
  return sutaWageBases[code] ?? 7000; // Default to $7,000 if state not found
}

export interface TaxCalculation {
  // Employee taxes (withheld from pay)
  employeeSocialSecurity: number;
  employeeMedicare: number;
  employeeFICA: number; // Combined SS + Medicare
  federalIncomeTax: number;
  stateIncomeTax: number;
  totalEmployeeTax: number;
  
  // Employer taxes (paid by employer)
  employerSocialSecurity: number;
  employerMedicare: number;
  employerFICA: number; // Combined SS + Medicare
  employerFUTA: number;
  employerSUTA: number;
  totalEmployerTax: number;
}

export function calculateAllTaxes(
  grossPay: number,
  stateCode: string,
  withholdFederalIncomeTax: boolean,
  withholdStateIncomeTax: boolean = true,
  ytdWages: number = 0 // Year-to-date wages for FUTA/SUTA calculation
): TaxCalculation {
  // Employee FICA taxes (always withheld)
  const employeeSocialSecurity = grossPay * SOCIAL_SECURITY_RATE;
  const employeeMedicare = grossPay * MEDICARE_RATE;
  const employeeFICA = employeeSocialSecurity + employeeMedicare; // 7.65%
  
  // Optional income tax withholding
  const federalIncomeTax = withholdFederalIncomeTax ? grossPay * FEDERAL_INCOME_TAX_RATE : 0;
  const stateIncomeTax = withholdStateIncomeTax ? grossPay * getStateTaxRate(stateCode) : 0;
  
  // Employer FICA (matching employee contribution)
  const employerSocialSecurity = grossPay * SOCIAL_SECURITY_RATE;
  const employerMedicare = grossPay * MEDICARE_RATE;
  const employerFICA = employerSocialSecurity + employerMedicare; // 7.65%
  
  // FUTA only applies to first $7,000 of wages per year
  const futaWagesRemaining = Math.max(0, FUTA_WAGE_BASE - ytdWages);
  const futaTaxableWages = Math.min(grossPay, futaWagesRemaining);
  const employerFUTA = futaTaxableWages * FUTA_RATE; // 0.6%
  
  // SUTA - varies by state, applies up to state wage base
  const sutaWageBase = getSUTAWageBase(stateCode);
  const sutaWagesRemaining = Math.max(0, sutaWageBase - ytdWages);
  const sutaTaxableWages = Math.min(grossPay, sutaWagesRemaining);
  const employerSUTA = sutaTaxableWages * getSUTARate(stateCode);
  
  return {
    employeeSocialSecurity,
    employeeMedicare,
    employeeFICA,
    federalIncomeTax,
    stateIncomeTax,
    totalEmployeeTax: employeeFICA + federalIncomeTax + stateIncomeTax,
    employerSocialSecurity,
    employerMedicare,
    employerFICA,
    employerFUTA,
    employerSUTA,
    totalEmployerTax: employerFICA + employerFUTA + employerSUTA,
  };
}
