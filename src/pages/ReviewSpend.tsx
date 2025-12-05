import { format } from "date-fns";
import { DollarSign, TrendingUp, Calendar, Building, User } from "lucide-react";
import Header from "@/components/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import type { PayslipRecord } from "@/types/payslip";

interface ReviewSpendProps {
  payslipRecords: PayslipRecord[];
}

const ReviewSpend = ({ payslipRecords }: ReviewSpendProps) => {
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
      federalTax: acc.federalTax + p.federalIncomeTax,
      stateTax: acc.stateTax + p.stateIncomeTax,
      totalEmployeeTax: acc.totalEmployeeTax + p.totalEmployeeTax,
      employerSS: acc.employerSS + p.employerSocialSecurity,
      employerMedicare: acc.employerMedicare + p.employerMedicare,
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
      federalTax: 0,
      stateTax: 0,
      totalEmployeeTax: 0,
      employerSS: 0,
      employerMedicare: 0,
      futa: 0,
      suta: 0,
      totalEmployerTax: 0,
      totalCost: 0,
    }
  );

  // Get current month/year totals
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
            {/* Summary Cards */}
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
                    <CardDescription>
                      Taxes deducted from employee's pay
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Social Security (6.2%)</span>
                        <span className="font-medium">{formatCurrency(totals.employeeSS)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Medicare (1.45%)</span>
                        <span className="font-medium">{formatCurrency(totals.employeeMedicare)}</span>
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
                        <span>Total Employee Taxes</span>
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
                      Employer Taxes
                    </CardTitle>
                    <CardDescription>
                      Additional taxes paid by employer
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Social Security (6.2%)</span>
                        <span className="font-medium">{formatCurrency(totals.employerSS)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Medicare (1.45%)</span>
                        <span className="font-medium">{formatCurrency(totals.employerMedicare)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">FUTA (Federal Unemployment)</span>
                        <span className="font-medium">{formatCurrency(totals.futa)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">SUTA (State Unemployment)</span>
                        <span className="font-medium">{formatCurrency(totals.suta)}</span>
                      </div>
                      <Separator />
                      <div className="flex justify-between font-semibold">
                        <span>Total Employer Taxes</span>
                        <span className="text-primary">{formatCurrency(totals.totalEmployerTax)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Payslip Records Table */}
            <Card variant="elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-primary" />
                  Payroll Records
                </CardTitle>
                <CardDescription>
                  Detailed breakdown of all payslips with employee and employer tax obligations
                </CardDescription>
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
                          <TableHead className="text-right">Gross Pay</TableHead>
                          <TableHead className="text-right">Employee Taxes</TableHead>
                          <TableHead className="text-right">Net Pay</TableHead>
                          <TableHead className="text-right">Employer Taxes</TableHead>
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
                            <TableCell className="font-medium">
                              {record.formData.employeeName}
                            </TableCell>
                            <TableCell className="text-right">
                              {formatCurrency(record.grossPay)}
                            </TableCell>
                            <TableCell className="text-right text-destructive">
                              -{formatCurrency(record.totalEmployeeTax)}
                            </TableCell>
                            <TableCell className="text-right font-semibold">
                              {formatCurrency(record.netPay)}
                            </TableCell>
                            <TableCell className="text-right text-muted-foreground">
                              {formatCurrency(record.totalEmployerTax)}
                            </TableCell>
                            <TableCell className="text-right font-bold">
                              {formatCurrency(record.totalCostToEmployer)}
                            </TableCell>
                          </TableRow>
                        ))}
                        {/* Totals Row */}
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

export default ReviewSpend;
