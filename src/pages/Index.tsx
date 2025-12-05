import { useState } from "react";
import Header from "@/components/Header";
import EmployeeForm, { EmployeeData, EmployerData } from "@/components/EmployeeForm";
import PayslipGenerator from "@/components/PayslipGenerator";

const Index = () => {
  const [employeeData, setEmployeeData] = useState<EmployeeData | null>(null);
  const [employerData, setEmployerData] = useState<EmployerData | null>(null);

  const handleEmployeeSubmit = (employee: EmployeeData, employer: EmployerData) => {
    setEmployeeData(employee);
    setEmployerData(employer);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="py-8">
        <div className="container mx-auto px-4">
          <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-2">
            <EmployeeForm onSubmit={handleEmployeeSubmit} />
            <PayslipGenerator employeeData={employeeData} employerData={employerData} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
