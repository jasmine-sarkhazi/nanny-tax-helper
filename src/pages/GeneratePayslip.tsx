import Header from "@/components/Header";
import PayslipGenerator from "@/components/PayslipGenerator";
import type { EmployeeData, EmployerData } from "@/components/EmployeeForm";
import type { PayslipRecord } from "@/types/payslip";

interface GeneratePayslipProps {
  employeeData: EmployeeData | null;
  employerData: EmployerData | null;
  onPayslipCreated?: (record: PayslipRecord) => void;
}

const GeneratePayslip = ({ employeeData, employerData, onPayslipCreated }: GeneratePayslipProps) => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="py-8">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl">
            <PayslipGenerator 
              employeeData={employeeData} 
              employerData={employerData}
              onPayslipCreated={onPayslipCreated}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default GeneratePayslip;
