export interface PayslipFormData {
  // Employer Info
  employerName: string;
  employerAddress: string;
  employerCity: string;
  employerState: string;
  employerZip: string;
  employerEIN: string;
  // Employee Info
  employeeName: string;
  employeeAddress: string;
  employeeCity: string;
  employeeState: string;
  employeeZip: string;
  employeeSSNLast4: string;
  // Pay Period
  payPeriodStart: Date | undefined;
  payPeriodEnd: Date | undefined;
  payDate: Date | undefined;
  // Hours & Pay
  regularHours: string;
  overtimeHours: string;
  hourlyRate: string;
  overtimeRate: string;
  // Additional Earnings
  sickLeaveHours: string;
  vacationHours: string;
  bonuses: string;
  // Deductions
  federalTax: string;
  socialSecurity: string;
  medicare: string;
  stateTax: string;
  otherDeductions: string;
  otherDeductionsDescription: string;
  // Payment
  venmoUsername: string;
}

export interface PayslipRecord {
  id: string;
  createdAt: Date;
  formData: PayslipFormData;
  grossPay: number;
  totalDeductions: number;
  netPay: number;
  status: "draft" | "final";
  // Employee taxes (withheld each pay period)
  employeeSocialSecurity: number;
  employeeMedicare: number;
  employeeFICA: number; // SS + Medicare combined (7.65%)
  federalIncomeTax: number;
  stateIncomeTax: number;
  totalEmployeeTax: number;
  // Employer taxes (paid quarterly)
  employerSocialSecurity: number;
  employerMedicare: number;
  employerFICA: number; // SS + Medicare combined (7.65%)
  employerFUTA: number;
  employerSUTA: number;
  totalEmployerTax: number;
  // Total cost to employer
  totalCostToEmployer: number;
  // Venmo transaction IDs that were combined to form this payslip (if any)
  venmoTransactionIds?: string[];
}
