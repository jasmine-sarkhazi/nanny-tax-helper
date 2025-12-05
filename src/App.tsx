import { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import AddEmployee from "./pages/AddEmployee";
import GeneratePayslip from "./pages/GeneratePayslip";
import NotFound from "./pages/NotFound";
import type { EmployeeData, EmployerData } from "./components/EmployeeForm";
import type { PayslipRecord } from "./types/payslip";

const queryClient = new QueryClient();

const STORAGE_KEYS = {
  employer: "nannytax_employer",
  employee: "nannytax_employee",
  payslips: "nannytax_payslips",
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

  const handleSaveEmployee = (employee: EmployeeData, employer: EmployerData) => {
    setEmployeeData(employee);
    setEmployerData(employer);
  };

  const handlePayslipCreated = (record: PayslipRecord) => {
    setPayslipRecords(prev => [...prev, record]);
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