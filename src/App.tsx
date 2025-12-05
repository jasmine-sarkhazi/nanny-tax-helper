import { useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import AddEmployee from "./pages/AddEmployee";
import GeneratePayslip from "./pages/GeneratePayslip";
import ReviewSpend from "./pages/ReviewSpend";
import NotFound from "./pages/NotFound";
import type { EmployeeData, EmployerData } from "./components/EmployeeForm";
import type { PayslipRecord } from "./types/payslip";

const queryClient = new QueryClient();

const AppRoutes = () => {
  const [employeeData, setEmployeeData] = useState<EmployeeData | null>(null);
  const [employerData, setEmployerData] = useState<EmployerData | null>(null);
  const [payslipRecords, setPayslipRecords] = useState<PayslipRecord[]>([]);

  const handleSaveEmployee = (employee: EmployeeData, employer: EmployerData) => {
    setEmployeeData(employee);
    setEmployerData(employer);
  };

  const handlePayslipCreated = (record: PayslipRecord) => {
    setPayslipRecords(prev => [...prev, record]);
  };

  return (
    <Routes>
      <Route path="/" element={<Index employeeData={employeeData} employerData={employerData} />} />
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
      <Route path="/review-spend" element={<ReviewSpend payslipRecords={payslipRecords} />} />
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
