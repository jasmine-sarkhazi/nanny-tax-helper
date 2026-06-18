import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Upload, FileText, CheckCircle2 } from "lucide-react";
import Header from "@/components/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "@/hooks/use-toast";
import type { EmployeeData, EmployerData } from "@/components/EmployeeForm";
import type { PayslipFormData, PayslipRecord } from "@/types/payslip";
import { parseVenmoCsv, filterPaymentsToEmployee, type VenmoTransaction } from "@/lib/venmoParser";
import { calculateAllTaxes } from "@/lib/taxRates";

interface VenmoImportProps {
  employeeData: EmployeeData | null;
  employerData: EmployerData | null;
  payslipRecords: PayslipRecord[];
  onPayslipCreated: (record: PayslipRecord) => void;
}

// A Venmo payment to the nanny is normally already net of any withholding
// (none, in practice). We treat the Venmo amount as gross pay and compute
// the FICA the employee owes on it. The user can override this with the
// "Amount is net pay" switch — in which case we back-solve gross from net.
function buildPayslipFromTransaction(
  tx: VenmoTransaction,
  employee: EmployeeData | null,
  employer: EmployerData | null,
  amountIsNet: boolean
): PayslipRecord {
  const paidAmount = Math.abs(tx.amount);
  const stateCode = employer?.state || "";
  const withholdFederal = employee?.withholdFederalTax ?? false;
  const withholdState = employee?.withholdStateTax ?? false;

  // If the Venmo amount is gross, computing taxes is straightforward.
  // If it's net, back-solve: net = gross * (1 - effective tax rate).
  let grossPay = paidAmount;
  if (amountIsNet) {
    const probe = calculateAllTaxes(1, stateCode, withholdFederal, withholdState);
    const effRate = probe.totalEmployeeTax; // taxes on a $1 gross
    grossPay = paidAmount / Math.max(0.0001, 1 - effRate);
  }

  const taxes = calculateAllTaxes(grossPay, stateCode, withholdFederal, withholdState);
  const netPay = grossPay - taxes.totalEmployeeTax;

  const hourlyRate = parseFloat(employee?.hourlyRate || "0") || 0;
  const regularHours = hourlyRate > 0 ? grossPay / hourlyRate : 0;

  const formData: PayslipFormData = {
    employerName: employer?.name || "",
    employerAddress: employer?.address || "",
    employerCity: employer?.city || "",
    employerState: employer?.state || "",
    employerZip: employer?.zip || "",
    employerEIN: employer?.ein || "",
    employeeName: employee?.name || tx.to,
    employeeAddress: "",
    employeeCity: "",
    employeeState: "",
    employeeZip: "",
    employeeSSNLast4: "",
    payPeriodStart: tx.datetime,
    payPeriodEnd: tx.datetime,
    payDate: tx.datetime,
    regularHours: regularHours.toFixed(2),
    overtimeHours: "0",
    hourlyRate: hourlyRate ? hourlyRate.toFixed(2) : "0",
    overtimeRate: hourlyRate ? (hourlyRate * 1.5).toFixed(2) : "0",
    sickLeaveHours: "0",
    vacationHours: "0",
    bonuses: "0",
    federalTax: taxes.federalIncomeTax.toFixed(2),
    socialSecurity: taxes.employeeSocialSecurity.toFixed(2),
    medicare: taxes.employeeMedicare.toFixed(2),
    stateTax: taxes.stateIncomeTax.toFixed(2),
    otherDeductions: "0",
    otherDeductionsDescription: "",
    venmoUsername: tx.to,
  };

  return {
    id: `venmo-${tx.id}`,
    createdAt: tx.datetime,
    formData,
    grossPay,
    totalDeductions: taxes.totalEmployeeTax,
    netPay,
    status: "final",
    employeeSocialSecurity: taxes.employeeSocialSecurity,
    employeeMedicare: taxes.employeeMedicare,
    employeeFICA: taxes.employeeFICA,
    federalIncomeTax: taxes.federalIncomeTax,
    stateIncomeTax: taxes.stateIncomeTax,
    totalEmployeeTax: taxes.totalEmployeeTax,
    employerSocialSecurity: taxes.employerSocialSecurity,
    employerMedicare: taxes.employerMedicare,
    employerFICA: taxes.employerFICA,
    employerFUTA: taxes.employerFUTA,
    employerSUTA: taxes.employerSUTA,
    totalEmployerTax: taxes.totalEmployerTax,
    totalCostToEmployer: grossPay + taxes.totalEmployerTax,
  };
}

const VenmoImport = ({ employeeData, employerData, payslipRecords, onPayslipCreated }: VenmoImportProps) => {
  const [transactions, setTransactions] = useState<VenmoTransaction[]>([]);
  const [recipientFilter, setRecipientFilter] = useState(employeeData?.name || "");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [amountIsNet, setAmountIsNet] = useState(false);
  const [fileName, setFileName] = useState<string>("");

  const existingIds = useMemo(
    () => new Set(payslipRecords.map((p) => p.id)),
    [payslipRecords]
  );

  const candidates = useMemo(
    () => filterPaymentsToEmployee(transactions, recipientFilter),
    [transactions, recipientFilter]
  );

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

  const handleFile = async (file: File) => {
    setFileName(file.name);
    const text = await file.text();
    const parsed = parseVenmoCsv(text);
    if (parsed.length === 0) {
      toast({
        title: "No transactions found",
        description: "Could not find any Venmo transactions in this file. Make sure it's an unmodified Venmo CSV export.",
        variant: "destructive",
      });
      return;
    }
    setTransactions(parsed);
    // Pre-select all new candidate payments by default.
    const matches = filterPaymentsToEmployee(parsed, recipientFilter);
    setSelected(new Set(matches.map((t) => t.id).filter((id) => !existingIds.has(`venmo-${id}`))));
    toast({
      title: `Loaded ${parsed.length} transactions`,
      description: `${filterPaymentsToEmployee(parsed, recipientFilter).length} look like payments to ${recipientFilter || "the employee"}.`,
    });
  };

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    const importable = candidates.filter((t) => !existingIds.has(`venmo-${t.id}`));
    if (selected.size === importable.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(importable.map((t) => t.id)));
    }
  };

  const handleImport = () => {
    let imported = 0;
    for (const tx of candidates) {
      if (!selected.has(tx.id)) continue;
      if (existingIds.has(`venmo-${tx.id}`)) continue;
      const record = buildPayslipFromTransaction(tx, employeeData, employerData, amountIsNet);
      onPayslipCreated(record);
      imported++;
    }
    setSelected(new Set());
    toast({
      title: imported === 0 ? "Nothing imported" : `Imported ${imported} payslip${imported === 1 ? "" : "s"}`,
      description: imported === 0
        ? "Select at least one payment to import."
        : "Payslips are now visible in the Payroll Records tab.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="py-8">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-4xl space-y-6">
            <Card variant="elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5 text-primary" />
                  Import from Venmo
                </CardTitle>
                <CardDescription>
                  Export your Venmo transactions as a CSV (from{" "}
                  <a
                    className="underline"
                    href="https://account.venmo.com/statement"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    account.venmo.com/statement
                  </a>
                  ) and upload it here. Payments matching your nanny's name will be turned into payslip records.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="venmo-csv">Venmo statement CSV</Label>
                    <Input
                      id="venmo-csv"
                      type="file"
                      accept=".csv,text/csv"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFile(file);
                      }}
                    />
                    {fileName && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <FileText className="h-3 w-3" /> {fileName}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="recipient-filter">Recipient name contains</Label>
                    <Input
                      id="recipient-filter"
                      value={recipientFilter}
                      onChange={(e) => setRecipientFilter(e.target.value)}
                      placeholder="e.g. Jane Doe"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-lg border bg-secondary/30 p-4">
                  <div>
                    <Label htmlFor="amount-is-net" className="text-sm font-medium">
                      Venmo amount is net pay (after taxes)
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Off (default): the Venmo amount is treated as gross pay. On: gross is back-calculated from net.
                    </p>
                  </div>
                  <Switch id="amount-is-net" checked={amountIsNet} onCheckedChange={setAmountIsNet} />
                </div>
              </CardContent>
            </Card>

            {candidates.length > 0 && (
              <Card variant="elevated">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Matching Payments ({candidates.length})</CardTitle>
                    <CardDescription>
                      Select which payments to convert into payslip records.
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={toggleAll}>
                      {selected.size === 0 ? "Select all new" : "Clear"}
                    </Button>
                    <Button size="sm" onClick={handleImport} disabled={selected.size === 0}>
                      Import {selected.size > 0 ? `(${selected.size})` : ""}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-10" />
                          <TableHead>Date</TableHead>
                          <TableHead>To</TableHead>
                          <TableHead>Note</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                          <TableHead className="w-24">Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {candidates.map((tx) => {
                          const already = existingIds.has(`venmo-${tx.id}`);
                          return (
                            <TableRow key={tx.id} className={already ? "opacity-50" : ""}>
                              <TableCell>
                                <Checkbox
                                  checked={selected.has(tx.id)}
                                  disabled={already}
                                  onCheckedChange={() => toggle(tx.id)}
                                />
                              </TableCell>
                              <TableCell className="whitespace-nowrap">
                                {format(tx.datetime, "MMM d, yyyy")}
                              </TableCell>
                              <TableCell className="font-medium">{tx.to}</TableCell>
                              <TableCell className="max-w-xs truncate text-muted-foreground">
                                {tx.note}
                              </TableCell>
                              <TableCell className="text-right">
                                {formatCurrency(Math.abs(tx.amount))}
                              </TableCell>
                              <TableCell>
                                {already ? (
                                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                    <CheckCircle2 className="h-3 w-3" /> Imported
                                  </span>
                                ) : (
                                  <span className="text-xs text-muted-foreground">{tx.status}</span>
                                )}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            )}

            {transactions.length > 0 && candidates.length === 0 && (
              <Card variant="elevated">
                <CardContent className="py-8 text-center text-muted-foreground">
                  No payments matched "{recipientFilter}". Adjust the recipient filter above.
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default VenmoImport;
