import { useState } from "react";
import { format } from "date-fns";
import { FileText, Calculator, DollarSign, Calendar, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/hooks/use-toast";
import type { EmployeeData } from "./EmployeeForm";

interface PayslipGeneratorProps {
  employeeData: EmployeeData | null;
}

interface PayslipData {
  hoursWorked: number;
  grossPay: number;
  federalTax: number;
  socialSecurity: number;
  medicare: number;
  stateTax: number;
  netPay: number;
}

const PayslipGenerator = ({ employeeData }: PayslipGeneratorProps) => {
  const [hoursWorked, setHoursWorked] = useState("");
  const [payslip, setPayslip] = useState<PayslipData | null>(null);

  const calculatePayslip = () => {
    if (!employeeData) {
      toast({
        title: "Missing Employee Data",
        description: "Please add employee information first.",
        variant: "destructive",
      });
      return;
    }

    const hours = parseFloat(hoursWorked);
    if (!hours || hours <= 0) {
      toast({
        title: "Invalid Hours",
        description: "Please enter valid hours worked.",
        variant: "destructive",
      });
      return;
    }

    const rate = parseFloat(employeeData.hourlyRate);
    const grossPay = hours * rate;

    let federalTax = 0;
    let socialSecurity = 0;
    let medicare = 0;
    let stateTax = 0;

    if (employeeData.withholdTaxes) {
      // Simplified tax calculations (approximate rates)
      federalTax = grossPay * 0.12; // 12% federal
      socialSecurity = grossPay * 0.062; // 6.2% Social Security
      medicare = grossPay * 0.0145; // 1.45% Medicare
      stateTax = grossPay * 0.05; // 5% state (varies by state)
    }

    const totalDeductions = federalTax + socialSecurity + medicare + stateTax;
    const netPay = grossPay - totalDeductions;

    setPayslip({
      hoursWorked: hours,
      grossPay,
      federalTax,
      socialSecurity,
      medicare,
      stateTax,
      netPay,
    });

    toast({
      title: "Payslip Generated",
      description: "Your payslip has been calculated successfully.",
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  return (
    <Card variant="elevated" className="animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          Generate Payslip
        </CardTitle>
        <CardDescription>
          Calculate wages and generate a detailed payslip
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {employeeData ? (
          <>
            <div className="rounded-lg border border-border bg-secondary/30 p-4">
              <h4 className="mb-2 text-sm font-medium text-muted-foreground">Current Employee</h4>
              <p className="font-display text-lg font-semibold">{employeeData.name}</p>
              <div className="mt-2 flex flex-wrap gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  Started: {employeeData.startDate ? format(employeeData.startDate, "PP") : "N/A"}
                </span>
                <span className="flex items-center gap-1">
                  <DollarSign className="h-3.5 w-3.5" />
                  {formatCurrency(parseFloat(employeeData.hourlyRate))}/hr
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="hours" className="text-sm font-medium">
                Hours Worked This Pay Period
              </Label>
              <div className="flex gap-3">
                <Input
                  id="hours"
                  type="number"
                  step="0.5"
                  min="0"
                  placeholder="Enter hours"
                  value={hoursWorked}
                  onChange={(e) => setHoursWorked(e.target.value)}
                  className="flex-1"
                />
                <Button onClick={calculatePayslip} size="lg">
                  <Calculator className="mr-2 h-4 w-4" />
                  Calculate
                </Button>
              </div>
            </div>

            {payslip && (
              <div className="animate-fade-in space-y-4 rounded-lg border border-primary/20 bg-card p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <h4 className="font-display text-lg font-semibold">Payslip Summary</h4>
                  <Button variant="outline" size="sm">
                    <Download className="mr-2 h-3.5 w-3.5" />
                    Export
                  </Button>
                </div>
                
                <Separator />
                
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Hours Worked</span>
                    <span className="font-medium">{payslip.hoursWorked} hrs</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Hourly Rate</span>
                    <span className="font-medium">{formatCurrency(parseFloat(employeeData.hourlyRate))}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Gross Pay</span>
                    <span className="font-semibold text-foreground">{formatCurrency(payslip.grossPay)}</span>
                  </div>
                </div>

                {employeeData.withholdTaxes && (
                  <>
                    <Separator />
                    <div className="space-y-3">
                      <h5 className="text-sm font-medium text-muted-foreground">Deductions</h5>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Federal Income Tax</span>
                        <span className="text-destructive">-{formatCurrency(payslip.federalTax)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Social Security (6.2%)</span>
                        <span className="text-destructive">-{formatCurrency(payslip.socialSecurity)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Medicare (1.45%)</span>
                        <span className="text-destructive">-{formatCurrency(payslip.medicare)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">State Income Tax</span>
                        <span className="text-destructive">-{formatCurrency(payslip.stateTax)}</span>
                      </div>
                    </div>
                  </>
                )}

                <Separator />
                
                <div className="flex justify-between">
                  <span className="text-lg font-semibold">Net Pay</span>
                  <span className="font-display text-xl font-bold text-primary">{formatCurrency(payslip.netPay)}</span>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="mb-4 rounded-full bg-secondary p-4">
              <FileText className="h-8 w-8 text-muted-foreground" />
            </div>
            <h4 className="mb-1 font-medium">No Employee Added</h4>
            <p className="text-sm text-muted-foreground">
              Please add employee information first to generate a payslip
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PayslipGenerator;
