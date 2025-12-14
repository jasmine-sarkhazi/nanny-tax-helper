export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  deadline: string;
  completed: boolean;
  completedAt?: Date;
  externalUrl?: string;
  internalRoute?: string;
  required: boolean;
}

export interface OnboardingData {
  steps: OnboardingStep[];
  employeeStartDate?: Date;
}

export const DEFAULT_ONBOARDING_STEPS: Omit<OnboardingStep, 'completed' | 'completedAt'>[] = [
  {
    id: 'w4',
    title: 'Collect W-4 Form',
    description: "Employee's federal tax withholding preferences",
    deadline: 'First day of work',
    externalUrl: 'https://www.irs.gov/forms-pubs/about-form-w-4',
    required: false,
  },
  {
    id: 'i9',
    title: 'Complete I-9 Verification',
    description: 'Verify employment eligibility',
    deadline: 'Within 3 business days',
    externalUrl: 'https://www.uscis.gov/i-9',
    required: false,
  },
  {
    id: 'employer-info',
    title: 'Enter Employer Information',
    description: 'Your name, address, and EIN for tax filings',
    deadline: 'Before first pay',
    internalRoute: '/add-employee',
    required: true,
  },
  {
    id: 'employee-info',
    title: 'Enter Employee Information',
    description: 'Name, address, hourly rate, and tax preferences',
    deadline: 'Before first pay',
    internalRoute: '/add-employee',
    required: true,
  },
  {
    id: 'new-hire-reporting',
    title: 'State New Hire Reporting',
    description: 'Report new employee to your state labor department',
    deadline: 'Within 20 days of hire',
    required: false,
  },
  {
    id: 'suta-registration',
    title: 'Register for State Unemployment',
    description: 'Get your SUTA account for state unemployment taxes',
    deadline: 'Before first pay',
    required: false,
  },
];
