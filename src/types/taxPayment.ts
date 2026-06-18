export type TaxPaymentCategory =
  | "fica" // Combined employer + employee FICA (paid with Sched H / Form 941)
  | "federalIncomeTax" // Federal income tax withheld and remitted
  | "futa" // Federal unemployment
  | "stateIncomeTax" // State income tax withheld and remitted
  | "suta" // State unemployment
  | "other";

export interface TaxPayment {
  id: string;
  date: Date; // payment date
  category: TaxPaymentCategory;
  amount: number;
  payee: string; // e.g., "IRS", "Utah State Tax Commission"
  reference: string; // confirmation #, check #, EFTPS ID
  notes: string;
  // Which payroll period this payment covers (free text — e.g., "Q1 2026", "2026")
  coverage: string;
}

export const TAX_CATEGORY_LABELS: Record<TaxPaymentCategory, string> = {
  fica: "FICA (SS + Medicare)",
  federalIncomeTax: "Federal Income Tax",
  futa: "FUTA",
  stateIncomeTax: "State Income Tax",
  suta: "SUTA / SUI",
  other: "Other",
};
