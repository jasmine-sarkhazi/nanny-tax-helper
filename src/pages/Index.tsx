import { useState } from "react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { UserPlus, FileText, DollarSign, TrendingUp, Calendar, Building, User, ExternalLink, Pencil, Clock, ChevronDown, Upload, Share2 } from "lucide-react";
import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { OnboardingChecklist } from "@/components/OnboardingChecklist";
import type { EmployeeData, EmployerData } from "@/components/EmployeeForm";
import type { PayslipRecord } from "@/types/payslip";
import type { OnboardingData } from "@/types/onboarding";
import { getSUTARate } from "@/lib/taxRates";

interface IndexProps {
  employeeData: EmployeeData | null;
  employerData: EmployerData | null;
  payslipRecords: PayslipRecord[];
  onboardingData: OnboardingData;
  onToggleOnboardingStep: (stepId: string) => void;
}

const Index = ({ employeeData, employerData, payslipRecords, onboardingData, onToggleOnboardingStep }: IndexProps) => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const finalPayslips = payslipRecords.filter(p => p.status === "final");

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const totals = finalPayslips.reduce(
    (acc, p) => ({
      grossPay: acc.grossPay + p.grossPay,
      netPay: acc.netPay + p.netPay,
      employeeSS: acc.employeeSS + p.employeeSocialSecurity,
      employeeMedicare: acc.employeeMedicare + p.employeeMedicare,
      employeeFICA: acc.employeeFICA + p.employeeSocialSecurity + p.employeeMedicare,
      federalTax: acc.federalTax + p.federalIncomeTax,
      stateTax: acc.stateTax + p.stateIncomeTax,
      totalEmployeeTax: acc.totalEmployeeTax + p.totalEmployeeTax,
      employerSS: acc.employerSS + p.employerSocialSecurity,
      employerMedicare: acc.employerMedicare + p.employerMedicare,
      employerFICA: acc.employerFICA + p.employerSocialSecurity + p.employerMedicare,
      futa: acc.futa + p.employerFUTA,
      suta: acc.suta + p.employerSUTA,
      totalEmployerTax: acc.totalEmployerTax + p.totalEmployerTax,
      totalCost: acc.totalCost + p.totalCostToEmployer,
    }),
    {
      grossPay: 0, netPay: 0, employeeSS: 0, employeeMedicare: 0, employeeFICA: 0,
      federalTax: 0, stateTax: 0, totalEmployeeTax: 0, employerSS: 0, employerMedicare: 0,
      employerFICA: 0, futa: 0, suta: 0, totalEmployerTax: 0, totalCost: 0,
    }
  );

  const employerState = finalPayslips[0]?.formData?.employerState || employerData?.state || "UT";

  const now = new Date();
  const currentMonthPayslips = finalPayslips.filter(p => {
    const created = new Date(p.createdAt);
    return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
  });

  const monthTotals = currentMonthPayslips.reduce(
    (acc, p) => ({
      netPay: acc.netPay + p.netPay,
      totalCost: acc.totalCost + p.totalCostToEmployer,
    }),
    { netPay: 0, totalCost: 0 }
  );

  // Calculate next quarterly deadline
  const getNextQuarterlyDeadline = () => {
    const month = now.getMonth();
    const year = now.getFullYear();
    if (month < 3) return `Q1 taxes due Apr 15, ${year}`;
    if (month < 6) return `Q2 taxes due Jul 15, ${year}`;
    if (month < 9) return `Q3 taxes due Oct 15, ${year}`;
    return `Q4 taxes due Jan 31, ${year + 1}`;
  };

  // Calculate onboarding progress for badge
  const completedOnboardingSteps = onboardingData.steps.filter(s => s.completed).length;
  const hasEmployerInfo = !!(employerData?.name && employerData?.address);
  const hasEmployeeInfo = !!(employeeData?.name && employeeData?.hourlyRate);
  const autoCompletedCount = (hasEmployerInfo ? 1 : 0) + (hasEmployeeInfo ? 1 : 0);
  const totalOnboardingComplete = Math.min(6, completedOnboardingSteps + autoCompletedCount);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="py-8">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-6xl space-y-6">
            {/* Tabs Navigation */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-grid">
                <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
                <TabsTrigger value="onboarding" className="relative">
                  Onboarding
                  {totalOnboardingComplete < 6 && (
                    <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                      {totalOnboardingComplete}/6
                    </span>
                  )}
                </TabsTrigger>
                <TabsTrigger value="records">Payroll Records</TabsTrigger>
              </TabsList>

              {/* Dashboard Tab */}
              <TabsContent value="dashboard" className="mt-6 space-y-6">
                {/* Hero Banner: Primary CTA + Deadline */}
                <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-primary/20">
                  <CardContent className="py-6">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                        <Button asChild size="lg" className="text-lg px-8">
                          <Link to="/generate-payslip">
                            <FileText className="h-5 w-5 mr-2" />
                            Generate Payslip
                          </Link>
                        </Button>
                        <Button asChild size="lg" variant="outline" className="text-lg px-6">
                          <Link to="/venmo-import">
                            <Upload className="h-5 w-5 mr-2" />
                            Import from Venmo
                          </Link>
                        </Button>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span className="text-sm">{getNextQuarterlyDeadline()}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Metrics Row */}
                <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
                  <Card variant="elevated" className="p-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      This Month
                    </div>
                    <p className="mt-1 text-2xl font-bold">{formatCurrency(monthTotals.netPay)}</p>
                    <p className="text-xs text-muted-foreground">Net paid</p>
                  </Card>
                  <Card variant="elevated" className="p-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <DollarSign className="h-4 w-4" />
                      YTD Cost
                    </div>
                    <p className="mt-1 text-2xl font-bold">{formatCurrency(totals.totalCost)}</p>
                    <p className="text-xs text-muted-foreground">Total employer cost</p>
                  </Card>
                  <Card variant="elevated" className="p-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Building className="h-4 w-4" />
                      Taxes Owed
                    </div>
                    <p className="mt-1 text-2xl font-bold">{formatCurrency(totals.totalEmployerTax)}</p>
                    <p className="text-xs text-muted-foreground">Employer taxes YTD</p>
                  </Card>
                  <Card variant="elevated" className="p-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <TrendingUp className="h-4 w-4" />
                      Payslips
                    </div>
                    <p className="mt-1 text-2xl font-bold">{finalPayslips.length}</p>
                    <p className="text-xs text-muted-foreground">Total generated</p>
                  </Card>
                </div>

                {/* Two-Column Layout */}
                <div className="grid gap-6 lg:grid-cols-5">
                  {/* Left: Quick Actions */}
                  <div className="lg:col-span-3 space-y-6">
                    {/* Recent Payslips Preview */}
                    <Card variant="elevated">
                      <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                          <DollarSign className="h-5 w-5 text-primary" />
                          Recent Payslips
                        </CardTitle>
                        <Button variant="ghost" size="sm" onClick={() => setActiveTab("records")}>
                          View All
                        </Button>
                      </CardHeader>
                      <CardContent>
                        {finalPayslips.length === 0 ? (
                          <p className="text-center py-8 text-muted-foreground">
                            No payslip records yet. Generate your first payslip to start tracking.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {finalPayslips.slice(-3).reverse().map((record) => (
                              <div key={record.id} className="flex items-center justify-between rounded-lg bg-secondary/30 p-3">
                                <div>
                                  <p className="font-medium">{record.formData.employeeName}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {record.formData.payPeriodStart && record.formData.payPeriodEnd
                                      ? `${format(record.formData.payPeriodStart, "MMM d")} - ${format(record.formData.payPeriodEnd, "MMM d, yyyy")}`
                                      : "N/A"}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p className="font-semibold">{formatCurrency(record.netPay)}</p>
                                  <p className="text-xs text-muted-foreground">Net Pay</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>

                  {/* Right Sidebar */}
                  <div className="lg:col-span-2 space-y-4">
                    {/* Employee Card */}
                    <Card variant="elevated">
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2 text-base">
                          <User className="h-4 w-4 text-primary" />
                          Employee
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        {employeeData ? (
                          <div className="space-y-2">
                            <p className="font-medium">{employeeData.name}</p>
                            <p className="text-sm text-muted-foreground">${employeeData.hourlyRate}/hr</p>
                            {employeeData.startDate && (
                              <p className="text-xs text-muted-foreground">
                                Started: {format(employeeData.startDate, "MMM d, yyyy")}
                              </p>
                            )}
                            <div className="flex gap-2 text-xs">
                              {employeeData.withholdFederalTax && (
                                <span className="rounded bg-secondary px-2 py-0.5">Fed Tax</span>
                              )}
                              {employeeData.withholdStateTax && (
                                <span className="rounded bg-secondary px-2 py-0.5">State Tax</span>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <p className="text-sm text-muted-foreground">No employee added</p>
                            <Button asChild size="sm" variant="outline">
                              <Link to="/add-employee">
                                <UserPlus className="h-3 w-3 mr-1" />
                                Add Employee
                              </Link>
                            </Button>
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* Employer Card */}
                    <Card variant="elevated">
                      <CardHeader className="pb-3 flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2 text-base">
                          <Building className="h-4 w-4 text-primary" />
                          Employer
                        </CardTitle>
                        <Button variant="ghost" size="icon" asChild className="h-8 w-8">
                          <Link to="/add-employee">
                            <Pencil className="h-4 w-4" />
                          </Link>
                        </Button>
                      </CardHeader>
                      <CardContent>
                        {employerData?.name ? (
                          <div className="space-y-2 text-sm">
                            <p className="font-medium">{employerData.name}</p>
                            {employerData.ein && (
                              <p className="text-muted-foreground">EIN: {employerData.ein}</p>
                            )}
                            {employerData.address && (
                              <p className="text-muted-foreground">{employerData.address}</p>
                            )}
                            {(employerData.city || employerData.state || employerData.zip) && (
                              <p className="text-muted-foreground">
                                {[employerData.city, employerData.state, employerData.zip].filter(Boolean).join(", ")}
                              </p>
                            )}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">No employer info</p>
                        )}
                      </CardContent>
                    </Card>

                    {/* Onboarding Progress */}
                    {totalOnboardingComplete < 6 && (
                      <Card variant="elevated" className="border-warning/30">
                        <CardContent className="py-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium">Onboarding Progress</p>
                              <p className="text-xs text-muted-foreground">{totalOnboardingComplete} of 6 steps complete</p>
                            </div>
                            <Button variant="outline" size="sm" onClick={() => setActiveTab("onboarding")}>
                              Continue
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Tax Forms */}
                    <Card variant="elevated">
                      <CardHeader className="pb-2">
                        <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground">
                          <FileText className="h-3 w-3" />
                          Tax Resources
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="flex flex-wrap gap-2">
                          <Button variant="ghost" size="sm" className="h-7 text-xs" asChild>
                            <a href="https://www.irs.gov/forms-pubs/about-schedule-h-form-1040" target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="h-3 w-3 mr-1" />
                              Schedule H
                            </a>
                          </Button>
                          <Button variant="ghost" size="sm" className="h-7 text-xs" asChild>
                            <a href="https://www.irs.gov/forms-pubs/about-form-1040" target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="h-3 w-3 mr-1" />
                              Form 1040
                            </a>
                          </Button>
                          <Button variant="ghost" size="sm" className="h-7 text-xs" asChild>
                            <a href="https://www.irs.gov/publications/p926" target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="h-3 w-3 mr-1" />
                              IRS Pub 926
                            </a>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </TabsContent>

              {/* Onboarding Tab */}
              <TabsContent value="onboarding" className="mt-6">
                <OnboardingChecklist
                  employeeData={employeeData}
                  employerData={employerData}
                  onboardingData={onboardingData}
                  onToggleStep={onToggleOnboardingStep}
                />
              </TabsContent>

              {/* Payroll Records Tab */}
              <TabsContent value="records" className="mt-6 space-y-6">
                <div className="grid gap-6 lg:grid-cols-5">
                  {/* Left: Payroll Records (Primary - 60%) */}
                  <div className="lg:col-span-3 space-y-6">
                    <Card variant="elevated">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <DollarSign className="h-5 w-5 text-primary" />
                          Payroll Records
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        {finalPayslips.length === 0 ? (
                          <p className="text-center py-8 text-muted-foreground">
                            No payslip records yet. Generate your first payslip to start tracking.
                          </p>
                        ) : (
                          <div className="overflow-x-auto">
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Pay Period</TableHead>
                                  <TableHead>Employee</TableHead>
                                  <TableHead className="text-right">Gross</TableHead>
                                  <TableHead className="text-right">Emp Tax</TableHead>
                                  <TableHead className="text-right">Net Pay</TableHead>
                                  <TableHead className="text-right">Empr Tax</TableHead>
                                  <TableHead className="text-right">Total</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {finalPayslips.map((record) => (
                                  <TableRow key={record.id}>
                                    <TableCell className="whitespace-nowrap">
                                      {record.formData.payPeriodStart && record.formData.payPeriodEnd
                                        ? `${format(record.formData.payPeriodStart, "MM/dd")} - ${format(record.formData.payPeriodEnd, "MM/dd/yy")}`
                                        : "N/A"}
                                    </TableCell>
                                    <TableCell className="font-medium">{record.formData.employeeName}</TableCell>
                                    <TableCell className="text-right">{formatCurrency(record.grossPay)}</TableCell>
                                    <TableCell className="text-right text-destructive">-{formatCurrency(record.totalEmployeeTax)}</TableCell>
                                    <TableCell className="text-right font-semibold">{formatCurrency(record.netPay)}</TableCell>
                                    <TableCell className="text-right text-muted-foreground">{formatCurrency(record.totalEmployerTax)}</TableCell>
                                    <TableCell className="text-right font-bold">{formatCurrency(record.totalCostToEmployer)}</TableCell>
                                  </TableRow>
                                ))}
                                <TableRow className="bg-secondary/30 font-semibold">
                                  <TableCell colSpan={2}>TOTALS</TableCell>
                                  <TableCell className="text-right">{formatCurrency(totals.grossPay)}</TableCell>
                                  <TableCell className="text-right text-destructive">-{formatCurrency(totals.totalEmployeeTax)}</TableCell>
                                  <TableCell className="text-right">{formatCurrency(totals.netPay)}</TableCell>
                                  <TableCell className="text-right">{formatCurrency(totals.totalEmployerTax)}</TableCell>
                                  <TableCell className="text-right">{formatCurrency(totals.totalCost)}</TableCell>
                                </TableRow>
                              </TableBody>
                            </Table>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>

                  {/* Right Sidebar (40%) */}
                  <div className="lg:col-span-2 space-y-4">
                    {/* Employee tax statement */}
                    <Card variant="elevated">
                      <CardContent className="py-4 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium">Employee Tax Statement</p>
                          <p className="text-xs text-muted-foreground">
                            Shareable summary of FICA owed by the employee.
                          </p>
                        </div>
                        <Button asChild variant="outline" size="sm">
                          <Link to="/employee-taxes">
                            <Share2 className="h-4 w-4 mr-1" />
                            Open
                          </Link>
                        </Button>
                      </CardContent>
                    </Card>

                    {/* Tax Summary - Collapsible */}
                    {finalPayslips.length > 0 && (
                      <Card variant="elevated">
                        <Collapsible defaultOpen>
                          <CollapsibleTrigger className="w-full">
                            <CardHeader className="pb-3 flex flex-row items-center justify-between">
                              <CardTitle className="flex items-center gap-2 text-base">
                                <TrendingUp className="h-4 w-4 text-primary" />
                                Tax Summary
                              </CardTitle>
                              <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180" />
                            </CardHeader>
                          </CollapsibleTrigger>
                          <CollapsibleContent>
                            <CardContent className="pt-0 space-y-4">
                              {/* Employee Taxes */}
                              <div className="space-y-2">
                                <h4 className="text-sm font-medium flex items-center gap-2">
                                  <User className="h-3 w-3" />
                                  Employee Withheld
                                </h4>
                                <div className="rounded-lg bg-secondary/30 p-3 space-y-1 text-sm">
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">FICA (7.65%)</span>
                                    <span>{formatCurrency(totals.employeeFICA)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Federal Tax</span>
                                    <span>{formatCurrency(totals.federalTax)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">State Tax</span>
                                    <span>{formatCurrency(totals.stateTax)}</span>
                                  </div>
                                  <Separator className="my-1" />
                                  <div className="flex justify-between font-semibold">
                                    <span>Total</span>
                                    <span className="text-destructive">{formatCurrency(totals.totalEmployeeTax)}</span>
                                  </div>
                                </div>
                              </div>

                              {/* Employer Taxes */}
                              <div className="space-y-2">
                                <h4 className="text-sm font-medium flex items-center gap-2">
                                  <Building className="h-3 w-3" />
                                  Employer Owed
                                </h4>
                                <div className="rounded-lg bg-secondary/30 p-3 space-y-1 text-sm">
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">FICA (7.65%)</span>
                                    <span>{formatCurrency(totals.employerFICA)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">FUTA (0.6%)</span>
                                    <span>{formatCurrency(totals.futa)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">{employerState} SUI ({(getSUTARate(employerState) * 100).toFixed(1)}%)</span>
                                    <span>{formatCurrency(totals.suta)}</span>
                                  </div>
                                  <Separator className="my-1" />
                                  <div className="flex justify-between font-semibold">
                                    <span>Total</span>
                                    <span className="text-primary">{formatCurrency(totals.totalEmployerTax)}</span>
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </CollapsibleContent>
                        </Collapsible>
                      </Card>
                    )}

                    {/* Tax Forms */}
                    <Card variant="elevated">
                      <CardHeader className="pb-2">
                        <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground">
                          <FileText className="h-3 w-3" />
                          Tax Resources
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="flex flex-wrap gap-2">
                          <Button variant="ghost" size="sm" className="h-7 text-xs" asChild>
                            <a href="https://www.irs.gov/forms-pubs/about-schedule-h-form-1040" target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="h-3 w-3 mr-1" />
                              Schedule H
                            </a>
                          </Button>
                          <Button variant="ghost" size="sm" className="h-7 text-xs" asChild>
                            <a href="https://www.irs.gov/forms-pubs/about-form-1040" target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="h-3 w-3 mr-1" />
                              Form 1040
                            </a>
                          </Button>
                          <Button variant="ghost" size="sm" className="h-7 text-xs" asChild>
                            <a href="https://www.irs.gov/publications/p926" target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="h-3 w-3 mr-1" />
                              IRS Pub 926
                            </a>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
