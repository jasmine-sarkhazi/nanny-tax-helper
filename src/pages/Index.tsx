import { useState } from "react";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import EmployeeForm, { EmployeeData } from "@/components/EmployeeForm";
import PayslipGenerator from "@/components/PayslipGenerator";

const Index = () => {
  const [employeeData, setEmployeeData] = useState<EmployeeData | null>(null);

  const handleEmployeeSubmit = (data: EmployeeData) => {
    setEmployeeData(data);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection />
        
        <section className="pb-16">
          <div className="container mx-auto px-4">
            <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2">
              <EmployeeForm onSubmit={handleEmployeeSubmit} />
              <PayslipGenerator employeeData={employeeData} />
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-border bg-card/50 py-8">
          <div className="container mx-auto px-4 text-center">
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} NannyTax. For informational purposes only. 
              Consult a tax professional for specific advice.
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default Index;
