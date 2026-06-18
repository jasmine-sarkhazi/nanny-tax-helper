import { useMemo } from "react";
import { format } from "date-fns";
import { Printer, AlertCircle } from "lucide-react";
import Header from "@/components/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { EmployeeData, EmployerData } from "@/components/EmployeeForm";
import type { PayslipRecord } from "@/types/payslip";
import { SOCIAL_SECURITY_RATE, MEDICARE_RATE, FICA_RATE } from "@/lib/taxRates";

interface EmployeeTaxesProps {
  employeeData: EmployeeData | null;
  employerData: EmployerData | null;
  payslipRecords: PayslipRecord[];
}

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

const EmployeeTaxes = ({ employeeData, employerData, payslipRecords }: EmployeeTaxesProps) => {
  const rows = useMemo(
    () =>
      payslipRecords
        .filter((p) => p.status === "final")
        .slice()
        .sort((a, b) => {
          const ad = a.formData.payDate ? new Date(a.formData.payDate).getTime() : 0;
          const bd = b.formData.payDate ? new Date(b.formData.payDate).getTime() : 0;
          return ad - bd;
        }),
    [payslipRecords]
  );

  const totals = rows.reduce(
    (acc, r) => ({
      gross: acc.gross + r.grossPay,
      ss: acc.ss + r.employeeSocialSecurity,
      medicare: acc.medicare + r.employeeMedicare,
      fica: acc.fica + r.employeeFICA,
      withheldFica: acc.withheldFica + r.employeeFICA,
      federal: acc.federal + r.federalIncomeTax,
      state: acc.state + r.stateIncomeTax,
    }),
    { gross: 0, ss: 0, medicare: 0, fica: 0, withheldFica: 0, federal: 0, state: 0 }
  );

  // For now, "withheld" mirrors what was computed on each payslip. If the
  // employer chose not to withhold, the payslip already reflects that
  // (taxes still computed but employee paid full amount via Venmo).
  // We'll show "FICA owed" separately as a flat 7.65% of gross — the
  // amount the employee is responsible for regardless of withholding.
  const ficaOwedTotal = totals.gross * FICA_RATE;

  return (
    <div className="min-h-screen bg-background print:bg-white">
      <div className="print:hidden">
        <Header />
      </div>
      <main className="py-8 print:py-2">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-4xl space-y-6">
            <Card variant="elevated" className="print:shadow-none print:border-0">
              <CardHeader className="flex flex-row items-start justify-between gap-4">
                <div>
                  <CardTitle>Employee Tax Statement</CardTitle>
                  <CardDescription>
                    Shareable summary of FICA (Social Security + Medicare) owed by
                    {employeeData?.name ? ` ${employeeData.name}` : " the employee"}
                    {employerData?.name ? ` (paid by ${employerData.name})` : ""}.
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="print:hidden"
                  onClick={() => window.print()}
                >
                  <Printer className="mr-2 h-4 w-4" />
                  Print / Save PDF
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg border bg-secondary/30 p-3 text-sm flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                  <p className="text-muted-foreground">
                    Even if no taxes are withheld from each payment, the employee is
                    still responsible for paying their share of FICA — Social Security
                    ({(SOCIAL_SECURITY_RATE * 100).toFixed(2)}%) and Medicare ({(MEDICARE_RATE * 100).toFixed(2)}%),
                    totaling {(FICA_RATE * 100).toFixed(2)}% of gross wages.
                  </p>
                </div>

                {rows.length === 0 ? (
                  <p className="py-8 text-center text-muted-foreground">
                    No payslip records yet. Generate payslips or import Venmo payments to populate this table.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Pay Date</TableHead>
                          <TableHead>Period</TableHead>
                          <TableHead className="text-right">Gross</TableHead>
                          <TableHead className="text-right">SS (6.2%)</TableHead>
                          <TableHead className="text-right">Medicare (1.45%)</TableHead>
                          <TableHead className="text-right">FICA owed</TableHead>
                          <TableHead className="text-right">Withheld</TableHead>
                          <TableHead className="text-right">Balance</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {rows.map((r) => {
                          const ficaOwed = r.grossPay * FICA_RATE;
                          const withheld = r.employeeFICA;
                          const balance = ficaOwed - withheld;
                          return (
                            <TableRow key={r.id}>
                              <TableCell className="whitespace-nowrap">
                                {r.formData.payDate
                                  ? format(new Date(r.formData.payDate), "MMM d, yyyy")
                                  : "—"}
                              </TableCell>
                              <TableCell className="whitespace-nowrap text-muted-foreground text-xs">
                                {r.formData.payPeriodStart && r.formData.payPeriodEnd
                                  ? `${format(new Date(r.formData.payPeriodStart), "MMM d")} – ${format(new Date(r.formData.payPeriodEnd), "MMM d")}`
                                  : "—"}
                              </TableCell>
                              <TableCell className="text-right">{fmt(r.grossPay)}</TableCell>
                              <TableCell className="text-right">{fmt(r.grossPay * SOCIAL_SECURITY_RATE)}</TableCell>
                              <TableCell className="text-right">{fmt(r.grossPay * MEDICARE_RATE)}</TableCell>
                              <TableCell className="text-right font-medium">{fmt(ficaOwed)}</TableCell>
                              <TableCell className="text-right text-muted-foreground">{fmt(withheld)}</TableCell>
                              <TableCell className={`text-right font-semibold ${balance > 0.005 ? "text-destructive" : ""}`}>
                                {fmt(balance)}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                      <TableFooter>
                        <TableRow>
                          <TableCell colSpan={2}>YTD Totals</TableCell>
                          <TableCell className="text-right">{fmt(totals.gross)}</TableCell>
                          <TableCell className="text-right">{fmt(totals.ss)}</TableCell>
                          <TableCell className="text-right">{fmt(totals.medicare)}</TableCell>
                          <TableCell className="text-right">{fmt(ficaOwedTotal)}</TableCell>
                          <TableCell className="text-right">{fmt(totals.withheldFica)}</TableCell>
                          <TableCell className="text-right font-bold">
                            {fmt(ficaOwedTotal - totals.withheldFica)}
                          </TableCell>
                        </TableRow>
                      </TableFooter>
                    </Table>
                  </div>
                )}

                {rows.length > 0 && (
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-lg border bg-secondary/30 p-3">
                      <p className="text-xs text-muted-foreground">YTD gross wages</p>
                      <p className="text-lg font-semibold">{fmt(totals.gross)}</p>
                    </div>
                    <div className="rounded-lg border bg-secondary/30 p-3">
                      <p className="text-xs text-muted-foreground">FICA owed by employee</p>
                      <p className="text-lg font-semibold">{fmt(ficaOwedTotal)}</p>
                    </div>
                    <div className="rounded-lg border bg-secondary/30 p-3">
                      <p className="text-xs text-muted-foreground">Outstanding balance</p>
                      <p className={`text-lg font-semibold ${ficaOwedTotal - totals.withheldFica > 0.005 ? "text-destructive" : ""}`}>
                        {fmt(ficaOwedTotal - totals.withheldFica)}
                      </p>
                    </div>
                  </div>
                )}

                <p className="text-xs text-muted-foreground print:mt-4">
                  Generated {format(new Date(), "MMM d, yyyy")}. FICA rates: Social Security 6.2% (on wages up to the annual wage base), Medicare 1.45%. This is an informational summary, not tax advice.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default EmployeeTaxes;
