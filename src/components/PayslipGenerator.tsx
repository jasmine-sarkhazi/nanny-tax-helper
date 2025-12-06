import { useState, useEffect } from "react";
import { format } from "date-fns";
import { FileText, Calculator, DollarSign, Calendar, Download, Building, User, MapPin, Hash, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { calculateAllTaxes, getStateTaxRate, getSUTARate } from "@/lib/taxRates";
import type { EmployeeData } from "./EmployeeForm";
import type { PayslipFormData, PayslipRecord } from "@/types/payslip";

interface EmployerData {
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  ein: string;
}

interface PayslipGeneratorProps {
  employeeData: EmployeeData | null;
  employerData: EmployerData | null;
  onPayslipCreated?: (record: PayslipRecord) => void;
}

const PayslipGenerator = ({ employeeData, employerData, onPayslipCreated }: PayslipGeneratorProps) => {
  const [formData, setFormData] = useState<PayslipFormData>({
    employerName: "",
    employerAddress: "",
    employerCity: "",
    employerState: "",
    employerZip: "",
    employerEIN: "",
    employeeName: "",
    employeeAddress: "",
    employeeCity: "",
    employeeState: "",
    employeeZip: "",
    employeeSSNLast4: "",
    payPeriodStart: undefined,
    payPeriodEnd: undefined,
    payDate: undefined,
    regularHours: "",
    overtimeHours: "0",
    hourlyRate: "",
    overtimeRate: "",
    sickLeaveHours: "0",
    vacationHours: "0",
    bonuses: "0",
    federalTax: "",
    socialSecurity: "",
    medicare: "",
    stateTax: "",
    otherDeductions: "0",
    otherDeductionsDescription: "",
    venmoUsername: "",
  });

  const [payslipRecord, setPayslipRecord] = useState<PayslipRecord | null>(null);
  const [draftPayslips, setDraftPayslips] = useState<PayslipRecord[]>([]);

  // Update form when employee data changes
  useEffect(() => {
    if (employeeData) {
      const hourlyRate = parseFloat(employeeData.hourlyRate) || 0;
      const overtimeRate = (hourlyRate * 1.5).toFixed(2);
      
      setFormData(prev => ({
        ...prev,
        employeeName: employeeData.name,
        hourlyRate: employeeData.hourlyRate,
        overtimeRate: overtimeRate,
      }));
    }
  }, [employeeData]);

  // Update form when employer data changes
  useEffect(() => {
    if (employerData) {
      setFormData(prev => ({
        ...prev,
        employerName: employerData.name,
        employerAddress: employerData.address,
        employerCity: employerData.city,
        employerState: employerData.state,
        employerZip: employerData.zip,
        employerEIN: employerData.ein,
      }));
    }
  }, [employerData]);

  // Auto-calculate taxes when hours/rate change
  useEffect(() => {
    const regularHours = parseFloat(formData.regularHours) || 0;
    const overtimeHours = parseFloat(formData.overtimeHours) || 0;
    const hourlyRate = parseFloat(formData.hourlyRate) || 0;
    const overtimeRate = parseFloat(formData.overtimeRate) || 0;
    const sickLeaveHours = parseFloat(formData.sickLeaveHours) || 0;
    const vacationHours = parseFloat(formData.vacationHours) || 0;
    const bonuses = parseFloat(formData.bonuses) || 0;

    const regularPay = regularHours * hourlyRate;
    const overtimePay = overtimeHours * overtimeRate;
    const sickPay = sickLeaveHours * hourlyRate;
    const vacationPay = vacationHours * hourlyRate;
    const grossPay = regularPay + overtimePay + sickPay + vacationPay + bonuses;

    if (grossPay > 0) {
      const stateCode = formData.employerState || "CA";
      const withholdFederal = employeeData?.withholdFederalTax ?? true;
      const withholdState = employeeData?.withholdStateTax ?? true;
      
      const taxes = calculateAllTaxes(grossPay, stateCode, withholdFederal, withholdState);
      
      setFormData(prev => ({
        ...prev,
        federalTax: taxes.federalIncomeTax.toFixed(2),
        socialSecurity: taxes.employeeSocialSecurity.toFixed(2),
        medicare: taxes.employeeMedicare.toFixed(2),
        stateTax: taxes.stateIncomeTax.toFixed(2),
      }));
    }
  }, [formData.regularHours, formData.overtimeHours, formData.hourlyRate, formData.overtimeRate, formData.sickLeaveHours, formData.vacationHours, formData.bonuses, formData.employerState, employeeData?.withholdFederalTax, employeeData?.withholdStateTax]);

  const updateField = (field: keyof PayslipFormData, value: string | Date | undefined) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const calculateTotals = () => {
    const regularHours = parseFloat(formData.regularHours) || 0;
    const overtimeHours = parseFloat(formData.overtimeHours) || 0;
    const hourlyRate = parseFloat(formData.hourlyRate) || 0;
    const overtimeRate = parseFloat(formData.overtimeRate) || 0;
    const sickLeaveHours = parseFloat(formData.sickLeaveHours) || 0;
    const vacationHours = parseFloat(formData.vacationHours) || 0;
    const bonuses = parseFloat(formData.bonuses) || 0;

    const regularPay = regularHours * hourlyRate;
    const overtimePay = overtimeHours * overtimeRate;
    const sickPay = sickLeaveHours * hourlyRate;
    const vacationPay = vacationHours * hourlyRate;
    const grossPay = regularPay + overtimePay + sickPay + vacationPay + bonuses;

    const federalTax = parseFloat(formData.federalTax) || 0;
    const socialSecurity = parseFloat(formData.socialSecurity) || 0;
    const medicare = parseFloat(formData.medicare) || 0;
    const stateTax = parseFloat(formData.stateTax) || 0;
    const otherDeductions = parseFloat(formData.otherDeductions) || 0;

    const totalDeductions = federalTax + socialSecurity + medicare + stateTax + otherDeductions;
    const netPay = grossPay - totalDeductions;

    return { grossPay, totalDeductions, netPay, regularPay, overtimePay, sickPay, vacationPay };
  };

  const openVenmoPayment = (record: PayslipRecord) => {
    if (!record.formData.venmoUsername) return;
    
    const venmoUrl = `venmo://paycharge?txn=pay&recipients=${encodeURIComponent(record.formData.venmoUsername)}&amount=${record.netPay.toFixed(2)}&note=${encodeURIComponent(`Payslip ${record.id} - Pay Period ${record.formData.payPeriodStart ? format(record.formData.payPeriodStart, "PP") : ""} to ${record.formData.payPeriodEnd ? format(record.formData.payPeriodEnd, "PP") : ""}`)}`;
    
    window.open(venmoUrl, "_blank");
  };

  const handleCreatePayslip = (isDraft: boolean = false, payImmediately: boolean = false) => {
    if (!isDraft) {
      if (!formData.employeeName.trim()) {
        toast({
          title: "Missing Information",
          description: "Please enter employee name.",
          variant: "destructive",
        });
        return;
      }

      if (!formData.regularHours || parseFloat(formData.regularHours) <= 0) {
        toast({
          title: "Missing Information",
          description: "Please enter regular hours worked.",
          variant: "destructive",
        });
        return;
      }

      if (!formData.payPeriodStart || !formData.payPeriodEnd) {
        toast({
          title: "Missing Information",
          description: "Please select pay period dates.",
          variant: "destructive",
        });
        return;
      }

      if (payImmediately && !formData.venmoUsername) {
        toast({
          title: "Missing Information",
          description: "Please enter Venmo username to pay.",
          variant: "destructive",
        });
        return;
      }
    }

    const { grossPay, totalDeductions, netPay } = calculateTotals();
    const stateCode = formData.employerState || "CA";
    const withholdFederal = employeeData?.withholdFederalTax ?? true;
    const withholdState = employeeData?.withholdStateTax ?? true;
    
    const taxes = calculateAllTaxes(grossPay, stateCode, withholdFederal, withholdState);

    const record: PayslipRecord = {
      id: isDraft ? `DRAFT-${Date.now()}` : `PAY-${Date.now()}`,
      createdAt: new Date(),
      formData: { ...formData },
      grossPay,
      totalDeductions,
      netPay,
      status: isDraft ? "draft" : "final",
      // Employee taxes (withheld each pay period)
      employeeSocialSecurity: taxes.employeeSocialSecurity,
      employeeMedicare: taxes.employeeMedicare,
      employeeFICA: taxes.employeeFICA,
      federalIncomeTax: taxes.federalIncomeTax,
      stateIncomeTax: taxes.stateIncomeTax,
      totalEmployeeTax: taxes.totalEmployeeTax,
      // Employer taxes (paid quarterly)
      employerSocialSecurity: taxes.employerSocialSecurity,
      employerMedicare: taxes.employerMedicare,
      employerFICA: taxes.employerFICA,
      employerFUTA: taxes.employerFUTA,
      employerSUTA: taxes.employerSUTA,
      totalEmployerTax: taxes.totalEmployerTax,
      // Total cost
      totalCostToEmployer: grossPay + taxes.totalEmployerTax,
    };

    if (isDraft) {
      setDraftPayslips(prev => [...prev, record]);
      toast({
        title: "Draft Saved",
        description: `Draft ${record.id} has been saved.`,
      });
    } else {
      setPayslipRecord(record);
      onPayslipCreated?.(record);
      toast({
        title: "Payslip Created",
        description: `Payslip ${record.id} has been generated successfully.`,
      });
      
      if (payImmediately) {
        openVenmoPayment(record);
      }
    }
  };

  const handleLoadDraft = (draft: PayslipRecord) => {
    setFormData(draft.formData);
    setDraftPayslips(prev => prev.filter(d => d.id !== draft.id));
    toast({
      title: "Draft Loaded",
      description: "Draft has been loaded into the form.",
    });
  };

  const handleDeleteDraft = (draftId: string) => {
    setDraftPayslips(prev => prev.filter(d => d.id !== draftId));
    toast({
      title: "Draft Deleted",
      description: "Draft has been removed.",
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const { grossPay, totalDeductions, netPay, regularPay, overtimePay, sickPay, vacationPay } = calculateTotals();
  
  // Calculate employer taxes for display
  const stateCode = formData.employerState || "CA";
  const withholdFederal = employeeData?.withholdFederalTax ?? true;
  const withholdState = employeeData?.withholdStateTax ?? true;
  const currentTaxes = calculateAllTaxes(grossPay, stateCode, withholdFederal, withholdState);

  return (
    <Card variant="elevated" className="animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          Generate Payslip
        </CardTitle>
        <CardDescription>
          Fill in the payslip details below. Fields are pre-filled from employee information.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Employer Information */}
        <div className="space-y-4">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Building className="h-4 w-4 text-primary" />
            Employer Information
          </h4>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="employerName">Employer Name</Label>
              <Input
                id="employerName"
                placeholder="Your name or business name"
                value={formData.employerName}
                onChange={(e) => updateField("employerName", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="employerEIN">EIN (Optional)</Label>
              <Input
                id="employerEIN"
                placeholder="XX-XXXXXXX"
                value={formData.employerEIN}
                onChange={(e) => updateField("employerEIN", e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="employerAddress">Street Address</Label>
            <Input
              id="employerAddress"
              placeholder="123 Main Street"
              value={formData.employerAddress}
              onChange={(e) => updateField("employerAddress", e.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="employerCity">City</Label>
              <Input
                id="employerCity"
                placeholder="City"
                value={formData.employerCity}
                onChange={(e) => updateField("employerCity", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="employerState">State (2-letter code)</Label>
              <Input
                id="employerState"
                placeholder="CA"
                maxLength={2}
                value={formData.employerState}
                onChange={(e) => updateField("employerState", e.target.value.toUpperCase())}
              />
              <p className="text-xs text-muted-foreground">
                Used for state tax calculation ({(getStateTaxRate(formData.employerState || "CA") * 100).toFixed(2)}% income tax)
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="employerZip">ZIP Code</Label>
              <Input
                id="employerZip"
                placeholder="12345"
                value={formData.employerZip}
                onChange={(e) => updateField("employerZip", e.target.value)}
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* Employee Information */}
        <div className="space-y-4">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <User className="h-4 w-4 text-primary" />
            Employee Information
          </h4>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="employeeName">Employee Name *</Label>
              <Input
                id="employeeName"
                placeholder="Employee full name"
                value={formData.employeeName}
                onChange={(e) => updateField("employeeName", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="employeeSSNLast4">SSN (Last 4 digits)</Label>
              <Input
                id="employeeSSNLast4"
                placeholder="XXXX"
                maxLength={4}
                value={formData.employeeSSNLast4}
                onChange={(e) => updateField("employeeSSNLast4", e.target.value.replace(/\D/g, ""))}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="employeeAddress">Street Address</Label>
            <Input
              id="employeeAddress"
              placeholder="123 Main Street"
              value={formData.employeeAddress}
              onChange={(e) => updateField("employeeAddress", e.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="employeeCity">City</Label>
              <Input
                id="employeeCity"
                placeholder="City"
                value={formData.employeeCity}
                onChange={(e) => updateField("employeeCity", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="employeeState">State</Label>
              <Input
                id="employeeState"
                placeholder="State"
                value={formData.employeeState}
                onChange={(e) => updateField("employeeState", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="employeeZip">ZIP Code</Label>
              <Input
                id="employeeZip"
                placeholder="12345"
                value={formData.employeeZip}
                onChange={(e) => updateField("employeeZip", e.target.value)}
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* Pay Period */}
        <div className="space-y-4">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Calendar className="h-4 w-4 text-primary" />
            Pay Period
          </h4>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>Period Start *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.payPeriodStart && "text-muted-foreground"
                    )}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {formData.payPeriodStart ? format(formData.payPeriodStart, "PP") : "Select date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={formData.payPeriodStart}
                    onSelect={(date) => updateField("payPeriodStart", date)}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>Period End *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.payPeriodEnd && "text-muted-foreground"
                    )}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {formData.payPeriodEnd ? format(formData.payPeriodEnd, "PP") : "Select date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={formData.payPeriodEnd}
                    onSelect={(date) => updateField("payPeriodEnd", date)}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>Pay Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.payDate && "text-muted-foreground"
                    )}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {formData.payDate ? format(formData.payDate, "PP") : "Select date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={formData.payDate}
                    onSelect={(date) => updateField("payDate", date)}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </div>

        <Separator />

        {/* Hours & Pay Rates */}
        <div className="space-y-4">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <DollarSign className="h-4 w-4 text-primary" />
            Hours & Pay Rates
          </h4>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="regularHours">Regular Hours *</Label>
              <Input
                id="regularHours"
                type="number"
                step="0.5"
                min="0"
                placeholder="0"
                value={formData.regularHours}
                onChange={(e) => updateField("regularHours", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hourlyRate">Hourly Rate *</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="hourlyRate"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={formData.hourlyRate}
                  onChange={(e) => updateField("hourlyRate", e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="overtimeHours">Overtime Hours</Label>
              <Input
                id="overtimeHours"
                type="number"
                step="0.5"
                min="0"
                placeholder="0"
                value={formData.overtimeHours}
                onChange={(e) => updateField("overtimeHours", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="overtimeRate">Overtime Rate (1.5x)</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="overtimeRate"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={formData.overtimeRate}
                  onChange={(e) => updateField("overtimeRate", e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>
        </div>

        <Separator />

        {/* Additional Earnings */}
        <div className="space-y-4">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Hash className="h-4 w-4 text-primary" />
            Additional Earnings
          </h4>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="sickLeaveHours">Sick Leave Hours</Label>
              <Input
                id="sickLeaveHours"
                type="number"
                step="0.5"
                min="0"
                placeholder="0"
                value={formData.sickLeaveHours}
                onChange={(e) => updateField("sickLeaveHours", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="vacationHours">Vacation Hours</Label>
              <Input
                id="vacationHours"
                type="number"
                step="0.5"
                min="0"
                placeholder="0"
                value={formData.vacationHours}
                onChange={(e) => updateField("vacationHours", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bonuses">Bonuses</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="bonuses"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={formData.bonuses}
                  onChange={(e) => updateField("bonuses", e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>
        </div>

        <Separator />

        {/* Tax Deductions */}
        <div className="space-y-4">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Calculator className="h-4 w-4 text-primary" />
            Employee Tax Deductions
            <span className="text-xs font-normal text-muted-foreground">(Auto-calculated, withheld from pay)</span>
          </h4>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="federalTax">Federal Income Tax {!withholdFederal && "(Not withheld)"}</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="federalTax"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={formData.federalTax}
                  readOnly
                  className="pl-10 bg-muted/50"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="socialSecurity">Social Security (6.2%)</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="socialSecurity"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={formData.socialSecurity}
                  readOnly
                  className="pl-10 bg-muted/50"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="medicare">Medicare (1.45%)</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="medicare"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={formData.medicare}
                  readOnly
                  className="pl-10 bg-muted/50"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="stateTax">State Income Tax ({(getStateTaxRate(stateCode) * 100).toFixed(2)}%)</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="stateTax"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={formData.stateTax}
                  readOnly
                  className="pl-10 bg-muted/50"
                />
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="otherDeductions">Other Deductions</Label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="otherDeductions"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={formData.otherDeductions}
                onChange={(e) => updateField("otherDeductions", e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="otherDeductionsDescription">Other Deductions Description</Label>
            <Input
              id="otherDeductionsDescription"
              placeholder="e.g., Health insurance, 401k"
              value={formData.otherDeductionsDescription}
              onChange={(e) => updateField("otherDeductionsDescription", e.target.value)}
            />
          </div>
        </div>

        <Separator />

        {/* Employer Taxes Preview */}
        {grossPay > 0 && (
          <>
            <div className="space-y-4">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <Building className="h-4 w-4 text-primary" />
                Employer Taxes
                <span className="text-xs font-normal text-muted-foreground">(Paid by employer, not deducted from pay)</span>
              </h4>
              <div className="rounded-lg border bg-secondary/20 p-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Employer Social Security (6.2%)</span>
                    <span className="font-medium">{formatCurrency(currentTaxes.employerSocialSecurity)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Employer Medicare (1.45%)</span>
                    <span className="font-medium">{formatCurrency(currentTaxes.employerMedicare)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">FUTA (0.6%)</span>
                    <span className="font-medium">{formatCurrency(currentTaxes.employerFUTA)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">SUTA ({(getSUTARate(stateCode) * 100).toFixed(2)}%)</span>
                    <span className="font-medium">{formatCurrency(currentTaxes.employerSUTA)}</span>
                  </div>
                </div>
                <Separator className="my-3" />
                <div className="flex justify-between font-medium">
                  <span>Total Employer Taxes</span>
                  <span className="text-primary">{formatCurrency(currentTaxes.totalEmployerTax)}</span>
                </div>
              </div>
            </div>

            <Separator />
          </>
        )}

        {/* Payment Information */}
        <div className="space-y-4">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <DollarSign className="h-4 w-4 text-primary" />
            Payment Method
          </h4>
          <div className="space-y-2">
            <Label htmlFor="venmoUsername">Employee's Venmo Username</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">@</span>
              <Input
                id="venmoUsername"
                placeholder="username"
                value={formData.venmoUsername}
                onChange={(e) => updateField("venmoUsername", e.target.value.replace(/^@/, ""))}
                className="pl-8"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Enter the employee's Venmo username to enable payment via Venmo
            </p>
          </div>
        </div>

        <Separator />

        {/* Summary */}
        <div className="rounded-lg border border-primary/20 bg-card p-5 shadow-sm">
          <h4 className="mb-4 font-display text-lg font-semibold">Pay Summary</h4>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Regular Pay ({formData.regularHours || 0} hrs × {formatCurrency(parseFloat(formData.hourlyRate) || 0)})</span>
              <span className="font-medium">{formatCurrency(regularPay)}</span>
            </div>
            {parseFloat(formData.overtimeHours) > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Overtime Pay ({formData.overtimeHours} hrs × {formatCurrency(parseFloat(formData.overtimeRate) || 0)})</span>
                <span className="font-medium">{formatCurrency(overtimePay)}</span>
              </div>
            )}
            {parseFloat(formData.sickLeaveHours) > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Sick Leave ({formData.sickLeaveHours} hrs)</span>
                <span className="font-medium">{formatCurrency(sickPay)}</span>
              </div>
            )}
            {parseFloat(formData.vacationHours) > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Vacation ({formData.vacationHours} hrs)</span>
                <span className="font-medium">{formatCurrency(vacationPay)}</span>
              </div>
            )}
            {parseFloat(formData.bonuses) > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Bonuses</span>
                <span className="font-medium">{formatCurrency(parseFloat(formData.bonuses))}</span>
              </div>
            )}
            <div className="flex justify-between border-t pt-2">
              <span className="font-medium">Gross Pay</span>
              <span className="font-semibold">{formatCurrency(grossPay)}</span>
            </div>
            <div className="flex justify-between text-sm text-destructive">
              <span>Employee Tax Deductions</span>
              <span>-{formatCurrency(totalDeductions)}</span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="text-lg font-semibold">Net Pay (to Employee)</span>
              <span className="font-display text-xl font-bold text-primary">{formatCurrency(netPay)}</span>
            </div>
            {grossPay > 0 && (
              <div className="flex justify-between pt-2 border-t">
                <span className="text-sm text-muted-foreground">Total Cost to Employer</span>
                <span className="font-semibold">{formatCurrency(grossPay + currentTaxes.totalEmployerTax)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Draft Payslips */}
        {draftPayslips.length > 0 && (
          <div className="rounded-lg border bg-secondary/20 p-4">
            <h4 className="mb-3 text-sm font-semibold flex items-center gap-2">
              <FileText className="h-4 w-4 text-muted-foreground" />
              Saved Drafts ({draftPayslips.length})
            </h4>
            <div className="space-y-2">
              {draftPayslips.map((draft) => (
                <div key={draft.id} className="flex items-center justify-between rounded-md bg-background p-3 text-sm">
                  <div>
                    <span className="font-medium">{draft.formData.employeeName || "Unnamed"}</span>
                    <span className="mx-2 text-muted-foreground">•</span>
                    <span className="text-muted-foreground">{formatCurrency(draft.netPay)}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleLoadDraft(draft)}>
                      Load
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDeleteDraft(draft.id)}>
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => handleCreatePayslip(true)} size="lg">
            <FileText className="mr-2 h-4 w-4" />
            Save as Draft
          </Button>
          <Button variant="secondary" onClick={() => handleCreatePayslip(false)} className="flex-1" size="lg">
            <FileText className="mr-2 h-4 w-4" />
            Create Payslip
          </Button>
          <Button 
            onClick={() => handleCreatePayslip(false, true)} 
            className="flex-1 bg-[#008CFF] hover:bg-[#0074D4] text-white" 
            size="lg"
            disabled={!formData.venmoUsername}
            title={!formData.venmoUsername ? "Enter Venmo username to enable" : ""}
          >
            <ExternalLink className="mr-2 h-4 w-4" />
            Pay and Create Payslip
          </Button>
        </div>

        {/* Generated Payslip Record */}
        {payslipRecord && (
          <div className="animate-fade-in rounded-lg border-2 border-primary/30 bg-primary/5 p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h4 className="font-display text-lg font-semibold text-primary">Payslip Created!</h4>
                <p className="text-sm text-muted-foreground">ID: {payslipRecord.id}</p>
              </div>
              <div className="flex gap-2">
                {payslipRecord.formData.venmoUsername && (
                  <Button
                    onClick={() => openVenmoPayment(payslipRecord)}
                    className="bg-[#008CFF] hover:bg-[#0074D4] text-white"
                    size="sm"
                  >
                    <ExternalLink className="mr-2 h-3.5 w-3.5" />
                    Pay {formatCurrency(payslipRecord.netPay)}
                  </Button>
                )}
                <Button variant="outline" size="sm">
                  <Download className="mr-2 h-3.5 w-3.5" />
                  Export PDF
                </Button>
              </div>
            </div>
            <div className="grid gap-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Employee:</span>
                <span className="font-medium">{payslipRecord.formData.employeeName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Pay Period:</span>
                <span className="font-medium">
                  {payslipRecord.formData.payPeriodStart && format(payslipRecord.formData.payPeriodStart, "PP")} - {payslipRecord.formData.payPeriodEnd && format(payslipRecord.formData.payPeriodEnd, "PP")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Gross Pay:</span>
                <span className="font-medium">{formatCurrency(payslipRecord.grossPay)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Employee Taxes:</span>
                <span className="font-medium text-destructive">-{formatCurrency(payslipRecord.totalEmployeeTax)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Net Pay:</span>
                <span className="font-bold text-primary">{formatCurrency(payslipRecord.netPay)}</span>
              </div>
              <Separator className="my-2" />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Employer Taxes:</span>
                <span className="font-medium">{formatCurrency(payslipRecord.totalEmployerTax)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Cost to Employer:</span>
                <span className="font-bold">{formatCurrency(payslipRecord.totalCostToEmployer)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Created:</span>
                <span className="font-medium">{format(payslipRecord.createdAt, "PPpp")}</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PayslipGenerator;
