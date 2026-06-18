import { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import AddEmployee from "./pages/AddEmployee";
import GeneratePayslip from "./pages/GeneratePayslip";
import VenmoImport from "./pages/VenmoImport";
import EmployeeTaxes from "./pages/EmployeeTaxes";
import PayslipDetail from "./pages/PayslipDetail";
import TaxPayments from "./pages/TaxPayments";
import NotFound from "./pages/NotFound";
import type { EmployeeData, EmployerData } from "./components/EmployeeForm";
import type { PayslipRecord } from "./types/payslip";
import type { OnboardingData, OnboardingStep } from "./types/onboarding";
import type { VenmoTransaction } from "./lib/venmoParser";
import type { TaxPayment } from "./types/taxPayment";

const queryClient = new QueryClient();

const STORAGE_KEYS = {
  employer: "nannytax_employer",
  employee: "nannytax_employee",
  payslips: "nannytax_payslips",
  onboarding: "nannytax_onboarding",
  venmo: "nannytax_venmo",
  taxPayments: "nannytax_taxpayments",
};

const AppRoutes = () => {
  const [employeeData, setEmployeeData] = useState<EmployeeData | null>(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.employee);
    if (stored) {
      const parsed = JSON.parse(stored);
      return { ...parsed, startDate: parsed.startDate ? new Date(parsed.startDate) : undefined };
    }
    return null;
  });

  const [employerData, setEmployerData] = useState<EmployerData | null>(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.employer);
    return stored ? JSON.parse(stored) : null;
  });

  const [payslipRecords, setPayslipRecords] = useState<PayslipRecord[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.payslips);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.map((p: PayslipRecord) => ({
        ...p,
        createdAt: new Date(p.createdAt),
        formData: {
          ...p.formData,
          payPeriodStart: p.formData.payPeriodStart ? new Date(p.formData.payPeriodStart) : undefined,
          payPeriodEnd: p.formData.payPeriodEnd ? new Date(p.formData.payPeriodEnd) : undefined,
        },
      }));
    }
    return [];
  });

  const [venmoTransactions, setVenmoTransactions] = useState<VenmoTransaction[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.venmo);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.map((t: VenmoTransaction) => ({ ...t, datetime: new Date(t.datetime) }));
    }
    return [];
  });

  const [taxPayments, setTaxPayments] = useState<TaxPayment[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.taxPayments);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.map((p: TaxPayment) => ({ ...p, date: new Date(p.date) }));
    }
    return [];
  });

  const [onboardingData, setOnboardingData] = useState<OnboardingData>(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.onboarding);
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        ...parsed,
        steps: parsed.steps.map((s: OnboardingStep) => ({
          ...s,
          completedAt: s.completedAt ? new Date(s.completedAt) : undefined,
        })),
        employeeStartDate: parsed.employeeStartDate ? new Date(parsed.employeeStartDate) : undefined,
      };
    }
    return { steps: [] };
  });

  // Persist employer data
  useEffect(() => {
    if (employerData) {
      localStorage.setItem(STORAGE_KEYS.employer, JSON.stringify(employerData));
    }
  }, [employerData]);

  // Persist employee data
  useEffect(() => {
    if (employeeData) {
      localStorage.setItem(STORAGE_KEYS.employee, JSON.stringify(employeeData));
    }
  }, [employeeData]);

  // Persist payslip records
  useEffect(() => {
    if (payslipRecords.length > 0) {
      localStorage.setItem(STORAGE_KEYS.payslips, JSON.stringify(payslipRecords));
    }
  }, [payslipRecords]);

  // Persist Venmo transactions
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.venmo, JSON.stringify(venmoTransactions));
  }, [venmoTransactions]);

  // Persist tax payments
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.taxPayments, JSON.stringify(taxPayments));
  }, [taxPayments]);

  // Persist onboarding data
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.onboarding, JSON.stringify(onboardingData));
  }, [onboardingData]);

  const handleSaveEmployee = (employee: EmployeeData, employer: EmployerData) => {
    setEmployeeData(employee);
    setEmployerData(employer);
  };

  const handlePayslipCreated = (record: PayslipRecord) => {
    setPayslipRecords(prev => [...prev, record]);
  };

  const handleAddTaxPayment = (payment: TaxPayment) => {
    setTaxPayments(prev => [...prev, payment]);
  };

  const handleDeleteTaxPayment = (id: string) => {
    setTaxPayments(prev => prev.filter(p => p.id !== id));
  };

  const handleToggleOnboardingStep = (stepId: string) => {
    setOnboardingData(prev => {
      const existingStep = prev.steps.find(s => s.id === stepId);
      if (existingStep) {
        return {
          ...prev,
          steps: prev.steps.map(s => 
            s.id === stepId 
              ? { ...s, completed: !s.completed, completedAt: !s.completed ? new Date() : undefined }
              : s
          ),
        };
      } else {
        return {
          ...prev,
          steps: [...prev.steps, { id: stepId, title: '', description: '', deadline: '', completed: true, completedAt: new Date(), required: false }],
        };
      }
    });
  };

  return (
    <Routes>
      <Route 
        path="/" 
        element={
          <Index 
            employeeData={employeeData} 
            employerData={employerData} 
            payslipRecords={payslipRecords}
            onboardingData={onboardingData}
            onToggleOnboardingStep={handleToggleOnboardingStep}
          />
        } 
      />
      <Route path="/add-employee" element={<AddEmployee onSave={handleSaveEmployee} />} />
      <Route 
        path="/generate-payslip" 
        element={
          <GeneratePayslip 
            employeeData={employeeData} 
            employerData={employerData}
            onPayslipCreated={handlePayslipCreated}
          />
        } 
      />
      <Route
        path="/venmo-import"
        element={
          <VenmoImport
            employeeData={employeeData}
            employerData={employerData}
            payslipRecords={payslipRecords}
            onPayslipCreated={handlePayslipCreated}
            transactions={venmoTransactions}
            onTransactionsLoaded={setVenmoTransactions}
          />
        }
      />
      <Route
        path="/employee-taxes"
        element={
          <EmployeeTaxes
            employeeData={employeeData}
            employerData={employerData}
            payslipRecords={payslipRecords}
          />
        }
      />
      <Route
        path="/payslip/:id"
        element={<PayslipDetail payslipRecords={payslipRecords} />}
      />
      <Route
        path="/tax-payments"
        element={
          <TaxPayments
            payslipRecords={payslipRecords}
            taxPayments={taxPayments}
            onAddTaxPayment={handleAddTaxPayment}
            onDeleteTaxPayment={handleDeleteTaxPayment}
          />
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;