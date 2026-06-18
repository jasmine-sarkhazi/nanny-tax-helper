import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Plus, Trash2, Receipt, CalendarIcon } from "lucide-react";
import Header from "@/components/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import type { PayslipRecord } from "@/types/payslip";
import { TAX_CATEGORY_LABELS, type TaxPayment, type TaxPaymentCategory } from "@/types/taxPayment";

interface TaxPaymentsProps {
  payslipRecords: PayslipRecord[];
  taxPayments: TaxPayment[];
  onAddTaxPayment: (payment: TaxPayment) => void;
  onDeleteTaxPayment: (id: string) => void;
}

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

const CATEGORY_ORDER: TaxPaymentCategory[] = [
  "fica",
  "federalIncomeTax",
  "futa",
  "stateIncomeTax",
  "suta",
  "other",
];

const TaxPayments = ({ payslipRecords, taxPayments, onAddTaxPayment, onDeleteTaxPayment }: TaxPaymentsProps) => {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [category, setCategory] = useState<TaxPaymentCategory>("fica");
  const [amount, setAmount] = useState("");
  const [payee, setPayee] = useState("");
  const [reference, setReference] = useState("");
  const [coverage, setCoverage] = useState("");
  const [notes, setNotes] = useState("");

  // Liability totals from payroll records, grouped by category.
  // FICA liability includes BOTH the employee-withheld and employer-matched
  // halves, since the employer remits both with one payment.
  const liability = useMemo(() => {
    return payslipRecords
      .filter((p) => p.status === "final")
      .reduce(
        (acc, p) => ({
          fica: acc.fica + p.employeeFICA + p.employerFICA,
          federalIncomeTax: acc.federalIncomeTax + p.federalIncomeTax,
          futa: acc.futa + p.employerFUTA,
          stateIncomeTax: acc.stateIncomeTax + p.stateIncomeTax,
          suta: acc.suta + p.employerSUTA,
          other: 0,
        }),
        { fica: 0, federalIncomeTax: 0, futa: 0, stateIncomeTax: 0, suta: 0, other: 0 }
      );
  }, [payslipRecords]);

  const paidByCategory = useMemo(() => {
    const totals: Record<TaxPaymentCategory, number> = {
      fica: 0,
      federalIncomeTax: 0,
      futa: 0,
      stateIncomeTax: 0,
      suta: 0,
      other: 0,
    };
    for (const p of taxPayments) totals[p.category] += p.amount;
    return totals;
  }, [taxPayments]);

  const sortedPayments = useMemo(
    () => taxPayments.slice().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [taxPayments]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!date || isNaN(amt) || amt <= 0) {
      toast({ title: "Missing fields", description: "Date and a positive amount are required.", variant: "destructive" });
      return;
    }
    onAddTaxPayment({
      id: `tp-${Date.now()}`,
      date,
      category,
      amount: amt,
      payee: payee.trim(),
      reference: reference.trim(),
      coverage: coverage.trim(),
      notes: notes.trim(),
    });
    setAmount("");
    setReference("");
    setNotes("");
    toast({ title: "Tax payment recorded" });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="py-8">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-5xl space-y-6">
            <Card variant="elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Receipt className="h-5 w-5 text-primary" />
                  Tax Payments
                </CardTitle>
                <CardDescription>
                  Log tax payments you've made to the IRS and your state. Tracks both employee withholdings remitted and employer-owed taxes paid.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {CATEGORY_ORDER.filter((c) => c !== "other").map((c) => {
                    const owed = liability[c];
                    const paid = paidByCategory[c];
                    const remaining = owed - paid;
                    return (
                      <div key={c} className="rounded-lg border bg-secondary/30 p-3">
                        <p className="text-xs text-muted-foreground">{TAX_CATEGORY_LABELS[c]}</p>
                        <div className="mt-1 text-sm flex justify-between">
                          <span className="text-muted-foreground">Liability</span>
                          <span>{fmt(owed)}</span>
                        </div>
                        <div className="text-sm flex justify-between">
                          <span className="text-muted-foreground">Paid</span>
                          <span>{fmt(paid)}</span>
                        </div>
                        <Separator className="my-1" />
                        <div className="text-sm flex justify-between font-semibold">
                          <span>Remaining</span>
                          <span className={remaining > 0.005 ? "text-destructive" : "text-muted-foreground"}>
                            {fmt(remaining)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader>
                <CardTitle className="text-base">Record a Payment</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="space-y-1">
                    <Label>Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {date ? format(date, "PPP") : "Select date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent align="start" className="w-auto p-0">
                        <Calendar mode="single" selected={date} onSelect={setDate} initialFocus className="pointer-events-auto" />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="tp-category">Category</Label>
                    <Select value={category} onValueChange={(v) => setCategory(v as TaxPaymentCategory)}>
                      <SelectTrigger id="tp-category">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORY_ORDER.map((c) => (
                          <SelectItem key={c} value={c}>
                            {TAX_CATEGORY_LABELS[c]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="tp-amount">Amount</Label>
                    <Input
                      id="tp-amount"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="tp-payee">Payee</Label>
                    <Input
                      id="tp-payee"
                      placeholder="IRS, State Tax Commission, …"
                      value={payee}
                      onChange={(e) => setPayee(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="tp-reference">Confirmation / Ref</Label>
                    <Input
                      id="tp-reference"
                      placeholder="EFTPS ID, check #, …"
                      value={reference}
                      onChange={(e) => setReference(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="tp-coverage">Covers</Label>
                    <Input
                      id="tp-coverage"
                      placeholder="Q1 2026, 2026 Schedule H, …"
                      value={coverage}
                      onChange={(e) => setCoverage(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2 lg:col-span-3">
                    <Label htmlFor="tp-notes">Notes</Label>
                    <Textarea
                      id="tp-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3">
                    <Button type="submit">
                      <Plus className="h-4 w-4 mr-1" />
                      Add Payment
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader>
                <CardTitle className="text-base">Payment History</CardTitle>
                <CardDescription>{sortedPayments.length} payment{sortedPayments.length === 1 ? "" : "s"} recorded.</CardDescription>
              </CardHeader>
              <CardContent>
                {sortedPayments.length === 0 ? (
                  <p className="py-8 text-center text-muted-foreground">No payments recorded yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                          <TableHead>Payee</TableHead>
                          <TableHead>Reference</TableHead>
                          <TableHead>Covers</TableHead>
                          <TableHead className="w-10" />
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {sortedPayments.map((p) => (
                          <TableRow key={p.id}>
                            <TableCell className="whitespace-nowrap">{format(new Date(p.date), "MMM d, yyyy")}</TableCell>
                            <TableCell>{TAX_CATEGORY_LABELS[p.category]}</TableCell>
                            <TableCell className="text-right font-medium">{fmt(p.amount)}</TableCell>
                            <TableCell className="text-muted-foreground">{p.payee || "—"}</TableCell>
                            <TableCell className="text-muted-foreground">{p.reference || "—"}</TableCell>
                            <TableCell className="text-muted-foreground">{p.coverage || "—"}</TableCell>
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => onDeleteTaxPayment(p.id)}
                                aria-label="Delete payment"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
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

export default TaxPayments;
