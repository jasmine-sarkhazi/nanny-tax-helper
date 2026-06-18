import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Upload, FileText, CheckCircle2, Link2, Merge } from "lucide-react";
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
  transactions: VenmoTransaction[];
  onTransactionsLoaded: (transactions: VenmoTransaction[]) => void;
}

// Builds a payslip from a paid amount and a pay-period date range.
// Treats the paid amount as gross pay by default, or back-solves gross
// from net when `amountIsNet` is on.
function buildPayslip(
  args: {
    id: string;
    paidAmount: number;
    periodStart: Date;
    periodEnd: Date;
    payDate: Date;
    employee: EmployeeData | null;
    employer: EmployerData | null;
    amountIsNet: boolean;
    venmoTransactionIds: string[];
    venmoUsername?: string;
  }
): PayslipRecord {
  const { id, paidAmount, periodStart, periodEnd, payDate, employee, employer, amountIsNet, venmoTransactionIds, venmoUsername } = args;
  const stateCode = employer?.state || "";
  const withholdFederal = employee?.withholdFederalTax ?? false;
  const withholdState = employee?.withholdStateTax ?? false;

  let grossPay = paidAmount;
  if (amountIsNet) {
    const probe = calculateAllTaxes(1, stateCode, withholdFederal, withholdState);
    grossPay = paidAmount / Math.max(0.0001, 1 - probe.totalEmployeeTax);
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
    employeeName: employee?.name || venmoUsername || "",
    employeeAddress: "",
    employeeCity: "",
    employeeState: "",
    employeeZip: "",
    employeeSSNLast4: "",
    payPeriodStart: periodStart,
    payPeriodEnd: periodEnd,
    payDate,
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
    venmoUsername: venmoUsername || "",
  };

  return {
    id,
    createdAt: payDate,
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
    venmoTransactionIds,
  };
}

const VenmoImport = ({
  employeeData,
  employerData,
  payslipRecords,
  onPayslipCreated,
  transactions,
  onTransactionsLoaded,
}: VenmoImportProps) => {
  const [recipientFilter, setRecipientFilter] = useState(employeeData?.name || "");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [amountIsNet, setAmountIsNet] = useState(false);
  const [showLinked, setShowLinked] = useState(false);
  const [fileName, setFileName] = useState<string>("");

  // Map of venmo tx id -> payslip id that already uses it.
  const linkedToPayslip = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of payslipRecords) {
      for (const tid of p.venmoTransactionIds ?? []) {
        map.set(tid, p.id);
      }
    }
    return map;
  }, [payslipRecords]);

  const candidates = useMemo(
    () => filterPaymentsToEmployee(transactions, recipientFilter),
    [transactions, recipientFilter]
  );

  const visibleCandidates = useMemo(
    () => (showLinked ? candidates : candidates.filter((t) => !linkedToPayslip.has(t.id))),
    [candidates, showLinked, linkedToPayslip]
  );

  const selectedTransactions = useMemo(
    () => candidates.filter((t) => selected.has(t.id) && !linkedToPayslip.has(t.id)),
    [candidates, selected, linkedToPayslip]
  );

  const selectedSum = selectedTransactions.reduce((s, t) => s + Math.abs(t.amount), 0);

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
    // Merge with existing persisted transactions, deduped by Venmo's own id.
    const byId = new Map(transactions.map((t) => [t.id, t]));
    for (const t of parsed) byId.set(t.id, t);
    const merged = Array.from(byId.values()).sort(
      (a, b) => b.datetime.getTime() - a.datetime.getTime()
    );
    onTransactionsLoaded(merged);
    toast({
      title: `Loaded ${parsed.length} transactions`,
      description: `${filterPaymentsToEmployee(parsed, recipientFilter).length} look like payments to ${recipientFilter || "the employee"}.`,
    });
  };

  const toggle = (id: string) => {
    if (linkedToPayslip.has(id)) return;
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    const importable = visibleCandidates.filter((t) => !linkedToPayslip.has(t.id));
    const allSelected = importable.every((t) => selected.has(t.id));
    if (allSelected) {
      setSelected(new Set());
    } else {
      setSelected(new Set(importable.map((t) => t.id)));
    }
  };

  // Import each selected transaction as its own payslip.
  const handleImportSeparate = () => {
    let imported = 0;
    for (const tx of selectedTransactions) {
      const record = buildPayslip({
        id: `venmo-${tx.id}`,
        paidAmount: Math.abs(tx.amount),
        periodStart: tx.datetime,
        periodEnd: tx.datetime,
        payDate: tx.datetime,
        employee: employeeData,
        employer: employerData,
        amountIsNet,
        venmoTransactionIds: [tx.id],
        venmoUsername: tx.to,
      });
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

  // Combine selected transactions into one payslip.
  const handleCombine = () => {
    if (selectedTransactions.length === 0) {
      toast({ title: "Select payments to combine", variant: "destructive" });
      return;
    }
    const sorted = selectedTransactions.slice().sort((a, b) => a.datetime.getTime() - b.datetime.getTime());
    const periodStart = sorted[0].datetime;
    const periodEnd = sorted[sorted.length - 1].datetime;
    const record = buildPayslip({
      id: `venmo-grp-${Date.now()}`,
      paidAmount: selectedSum,
      periodStart,
      periodEnd,
      payDate: periodEnd,
      employee: employeeData,
      employer: employerData,
      amountIsNet,
      venmoTransactionIds: sorted.map((t) => t.id),
      venmoUsername: sorted[0].to,
    });
    onPayslipCreated(record);
    setSelected(new Set());
    toast({
      title: "Combined payslip created",
      description: `${sorted.length} payments → ${formatCurrency(selectedSum)} ${amountIsNet ? "net" : "gross"} on ${format(periodEnd, "MMM d, yyyy")}.`,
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
                  ) and upload it here. Group multiple payments into one payslip, or import each as its own.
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
                    {transactions.length > 0 && (
                      <p className="text-xs text-muted-foreground">
                        {transactions.length} transaction{transactions.length === 1 ? "" : "s"} stored. Upload another CSV to add more.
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
                      Amount is net pay (after taxes)
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Off (default): treat Venmo amounts as gross pay. On: back-solve gross from net.
                    </p>
                  </div>
                  <Switch id="amount-is-net" checked={amountIsNet} onCheckedChange={setAmountIsNet} />
                </div>

                <div className="flex items-center justify-between rounded-lg border bg-secondary/30 p-4">
                  <div>
                    <Label htmlFor="show-linked" className="text-sm font-medium">
                      Show payments already linked to a payslip
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Useful for auditing past groupings.
                    </p>
                  </div>
                  <Switch id="show-linked" checked={showLinked} onCheckedChange={setShowLinked} />
                </div>
              </CardContent>
            </Card>

            {visibleCandidates.length > 0 && (
              <Card variant="elevated">
                <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-3">
                  <div>
                    <CardTitle>Payments ({visibleCandidates.length})</CardTitle>
                    <CardDescription>
                      Select payments, then combine into one payslip or import each separately.
                    </CardDescription>
                  </div>
                  <div className="flex flex-wrap gap-2 items-center">
                    {selectedTransactions.length > 0 && (
                      <span className="text-sm text-muted-foreground mr-2">
                        {selectedTransactions.length} selected · {formatCurrency(selectedSum)}
                      </span>
                    )}
                    <Button variant="outline" size="sm" onClick={toggleAll}>
                      {visibleCandidates.every((t) => selected.has(t.id) || linkedToPayslip.has(t.id))
                        ? "Clear"
                        : "Select all"}
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleCombine}
                      disabled={selectedTransactions.length === 0}
                    >
                      <Merge className="h-4 w-4 mr-1" />
                      Combine into one payslip
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleImportSeparate}
                      disabled={selectedTransactions.length === 0}
                    >
                      Import each separately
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
                          <TableHead className="w-32">Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {visibleCandidates.map((tx) => {
                          const linkedId = linkedToPayslip.get(tx.id);
                          return (
                            <TableRow key={tx.id} className={linkedId ? "opacity-60" : ""}>
                              <TableCell>
                                <Checkbox
                                  checked={selected.has(tx.id)}
                                  disabled={!!linkedId}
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
                                {linkedId ? (
                                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                    <Link2 className="h-3 w-3" /> Linked
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                    <CheckCircle2 className="h-3 w-3" /> {tx.status || "Unlinked"}
                                  </span>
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

            {transactions.length > 0 && visibleCandidates.length === 0 && (
              <Card variant="elevated">
                <CardContent className="py-8 text-center text-muted-foreground">
                  {candidates.length === 0
                    ? `No payments matched "${recipientFilter}". Adjust the recipient filter above.`
                    : "All matching payments are already linked to a payslip. Toggle \"Show linked\" to view them."}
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
