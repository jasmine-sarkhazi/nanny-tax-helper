import { format } from "date-fns";
import { Link } from "react-router-dom";
import { UserPlus, FileText, DollarSign, TrendingUp, Calendar, Building, User, ExternalLink } from "lucide-react";
import Header from "@/components/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import type { EmployeeData, EmployerData } from "@/components/EmployeeForm";
import type { PayslipRecord } from "@/types/payslip";
import { getSUTARate, getSUTAWageBase } from "@/lib/taxRates";

interface IndexProps {
  employeeData: EmployeeData | null;
  employerData: EmployerData | null;
  payslipRecords: PayslipRecord[];
}

const Index = ({ employeeData, employerData, payslipRecords }: IndexProps) => {
  const finalPayslips = payslipRecords.filter(p => p.status === "final");

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  // Calculate totals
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
      grossPay: 0,
      netPay: 0,
      employeeSS: 0,
      employeeMedicare: 0,
      employeeFICA: 0,
      federalTax: 0,
      stateTax: 0,
      totalEmployeeTax: 0,
      employerSS: 0,
      employerMedicare: 0,
      employerFICA: 0,
      futa: 0,
      suta: 0,
      totalEmployerTax: 0,
      totalCost: 0,
    }
  );

  const employerState = finalPayslips[0]?.formData?.employerState || "UT";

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

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="py-8">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-6xl space-y-6">
            {/* Quick Actions & Info */}
            <div className="grid gap-6 md:grid-cols-3">
              {/* Employee Summary */}
              <Card variant="elevated">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <User className="h-5 w-5 text-primary" />
                    Employee
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {employeeData ? (
                    <div className="space-y-1">
                      <p className="font-medium">{employeeData.name}</p>
                      <p className="text-sm text-muted-foreground">${employeeData.hourlyRate}/hr</p>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No employee added</p>
                  )}
                </CardContent>
              </Card>

              {/* Employer Summary */}
              <Card variant="elevated">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Building className="h-5 w-5 text-primary" />
                    Employer
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {employerData?.name ? (
                    <div className="space-y-1">
                      <p className="font-medium">{employerData.name}</p>
                      <p className="text-sm text-muted-foreground">{employerData.state || "No state"}</p>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No employer info</p>
                  )}
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card variant="elevated">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2">
                    <Button asChild size="sm" className="flex-1">
                      <Link to="/add-employee">
                        <UserPlus className="h-4 w-4 mr-1" />
                        Employee
                      </Link>
                    </Button>
                    <Button asChild size="sm" variant="secondary" className="flex-1">
                      <Link to="/generate-payslip">
                        <FileText className="h-4 w-4 mr-1" />
                        Payslip
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Spending Overview */}
            <Card variant="elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Spending Overview
                </CardTitle>
                <CardDescription>
                  Track your household employee expenses and tax obligations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-4">
                  <div className="rounded-lg border bg-secondary/30 p-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      This Month (Net Pay)
                    </div>
                    <p className="mt-2 text-2xl font-bold">{formatCurrency(monthTotals.netPay)}</p>
                  </div>
                  <div className="rounded-lg border bg-secondary/30 p-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Building className="h-4 w-4" />
                      This Month (Total Cost)
                    </div>
                    <p className="mt-2 text-2xl font-bold">{formatCurrency(monthTotals.totalCost)}</p>
                  </div>
                  <div className="rounded-lg border bg-secondary/30 p-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <DollarSign className="h-4 w-4" />
                      Year to Date (Total Cost)
                    </div>
                    <p className="mt-2 text-2xl font-bold">{formatCurrency(totals.totalCost)}</p>
                  </div>
                  <div className="rounded-lg border bg-secondary/30 p-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <TrendingUp className="h-4 w-4" />
                      Total Payslips
                    </div>
                    <p className="mt-2 text-2xl font-bold">{finalPayslips.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Federal Tax Forms */}
            <Card variant="elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  Federal Nanny Tax Forms
                </CardTitle>
                <CardDescription>
                  Required IRS forms for household employers
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3">
                  <Button variant="outline" asChild>
                    <a href="https://www.irs.gov/forms-pubs/about-schedule-h-form-1040" target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Schedule H
                    </a>
                  </Button>
                  <Button variant="outline" asChild>
                    <a href="https://www.irs.gov/forms-pubs/about-form-1040" target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Form 1040
                    </a>
                  </Button>
                  <Button variant="outline" asChild>
                    <a href="https://www.irs.gov/publications/p926" target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      IRS Pub 926
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Tax Summary */}
            {finalPayslips.length > 0 && (
              <div className="grid gap-6 md:grid-cols-2">
                {/* Employee Taxes */}
                <Card variant="elevated">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <User className="h-4 w-4 text-primary" />
                      Employee Taxes (Withheld)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="rounded-lg bg-secondary/30 p-3">
                        <div className="flex justify-between text-sm font-medium">
                          <span>FICA (7.65%)</span>
                          <span>{formatCurrency(totals.employeeFICA)}</span>
                        </div>
                        <div className="mt-2 space-y-1 pl-3 text-xs text-muted-foreground">
                          <div className="flex justify-between">
                            <span>Social Security (6.2%)</span>
                            <span>{formatCurrency(totals.employeeSS)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Medicare (1.45%)</span>
                            <span>{formatCurrency(totals.employeeMedicare)}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Federal Income Tax</span>
                        <span className="font-medium">{formatCurrency(totals.federalTax)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">State Income Tax</span>
                        <span className="font-medium">{formatCurrency(totals.stateTax)}</span>
                      </div>
                      <Separator />
                      <div className="flex justify-between font-semibold">
                        <span>Total Withheld</span>
                        <span className="text-destructive">{formatCurrency(totals.totalEmployeeTax)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Employer Taxes */}
                <Card variant="elevated">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Building className="h-4 w-4 text-primary" />
                      Employer Taxes (Quarterly)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="rounded-lg bg-secondary/30 p-3">
                        <div className="flex justify-between text-sm font-medium">
                          <span>FICA (7.65%)</span>
                          <span>{formatCurrency(totals.employerFICA)}</span>
                        </div>
                        <div className="mt-2 space-y-1 pl-3 text-xs text-muted-foreground">
                          <div className="flex justify-between">
                            <span>Social Security (6.2%)</span>
                            <span>{formatCurrency(totals.employerSS)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Medicare (1.45%)</span>
                            <span>{formatCurrency(totals.employerMedicare)}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">FUTA (0.6% on first $7,000)</span>
                        <span className="font-medium">{formatCurrency(totals.futa)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">
                          {employerState} SUI ({(getSUTARate(employerState) * 100).toFixed(1)}% on ${getSUTAWageBase(employerState).toLocaleString()})
                        </span>
                        <span className="font-medium">{formatCurrency(totals.suta)}</span>
                      </div>
                      <Separator />
                      <div className="flex justify-between font-semibold">
                        <span>Total Employer Tax</span>
                        <span className="text-primary">{formatCurrency(totals.totalEmployerTax)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Payroll Records Table */}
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
                          <TableHead className="text-right">Employee Tax</TableHead>
                          <TableHead className="text-right">Net Pay</TableHead>
                          <TableHead className="text-right">Employer Tax</TableHead>
                          <TableHead className="text-right">Total Cost</TableHead>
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
        </div>
      </main>
    </div>
  );
};

export default Index;