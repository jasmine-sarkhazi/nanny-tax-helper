import { useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { format } from "date-fns";
import { Printer, Mail, ArrowLeft } from "lucide-react";
import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import type { PayslipRecord } from "@/types/payslip";

interface PayslipDetailProps {
  payslipRecords: PayslipRecord[];
}

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

const Row = ({ label, value, strong }: { label: string; value: string; strong?: boolean }) => (
  <div className={`flex justify-between py-1 text-sm ${strong ? "font-semibold" : ""}`}>
    <span className="text-muted-foreground">{label}</span>
    <span>{value}</span>
  </div>
);

function buildEmailBody(p: PayslipRecord): string {
  const f = p.formData;
  const period =
    f.payPeriodStart && f.payPeriodEnd
      ? `${format(new Date(f.payPeriodStart), "MMM d, yyyy")} – ${format(new Date(f.payPeriodEnd), "MMM d, yyyy")}`
      : "";
  const lines = [
    `Hi ${f.employeeName || ""},`,
    "",
    `Attached is your payslip${period ? ` for ${period}` : ""}.`,
    "",
    `Gross Pay: ${fmt(p.grossPay)}`,
    `Social Security (6.2%): ${fmt(p.employeeSocialSecurity)}`,
    `Medicare (1.45%): ${fmt(p.employeeMedicare)}`,
    `Federal Income Tax: ${fmt(p.federalIncomeTax)}`,
    `State Income Tax: ${fmt(p.stateIncomeTax)}`,
    `Total Withheld: ${fmt(p.totalEmployeeTax)}`,
    `Net Pay: ${fmt(p.netPay)}`,
    "",
    `Pay Date: ${f.payDate ? format(new Date(f.payDate), "MMM d, yyyy") : ""}`,
    "",
    `Thanks,`,
    `${f.employerName || ""}`,
  ];
  return lines.join("\n");
}

const PayslipDetail = ({ payslipRecords }: PayslipDetailProps) => {
  const { id } = useParams<{ id: string }>();
  const payslip = useMemo(() => payslipRecords.find((p) => p.id === id), [payslipRecords, id]);

  const [emailTo, setEmailTo] = useState("");
  const [emailBody, setEmailBody] = useState(payslip ? buildEmailBody(payslip) : "");

  if (!payslip) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="py-12">
          <div className="container mx-auto px-4 text-center space-y-3">
            <p>Payslip not found.</p>
            <Button asChild variant="outline">
              <Link to="/">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back to dashboard
              </Link>
            </Button>
          </div>
        </main>
      </div>
    );
  }

  const f = payslip.formData;
  const subject = `Payslip ${
    f.payPeriodStart && f.payPeriodEnd
      ? `${format(new Date(f.payPeriodStart), "MMM d")}-${format(new Date(f.payPeriodEnd), "MMM d, yyyy")}`
      : ""
  } — ${f.employeeName}`;

  const handleSendEmail = () => {
    const url = `mailto:${encodeURIComponent(emailTo)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(emailBody)}`;
    window.location.href = url;
  };

  return (
    <div className="min-h-screen bg-background print:bg-white">
      <div className="print:hidden">
        <Header />
      </div>
      <main className="py-8 print:py-0">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl space-y-4">
            <div className="flex items-center justify-between print:hidden">
              <Button asChild variant="ghost" size="sm">
                <Link to="/">
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Back
                </Link>
              </Button>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => window.print()}>
                  <Printer className="h-4 w-4 mr-1" />
                  Print
                </Button>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <Mail className="h-4 w-4 mr-1" />
                      Send via email
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Send payslip via email</DialogTitle>
                      <DialogDescription>
                        Opens your default email client with the payslip details pre-filled.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <Label htmlFor="email-to">To</Label>
                        <Input
                          id="email-to"
                          type="email"
                          placeholder="employee@example.com"
                          value={emailTo}
                          onChange={(e) => setEmailTo(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="email-subject">Subject</Label>
                        <Input id="email-subject" value={subject} readOnly />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="email-body">Message</Label>
                        <Textarea
                          id="email-body"
                          rows={12}
                          value={emailBody}
                          onChange={(e) => setEmailBody(e.target.value)}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button onClick={handleSendEmail} disabled={!emailTo}>
                        <Mail className="h-4 w-4 mr-1" />
                        Open in mail client
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            <Card variant="elevated" className="print:shadow-none print:border-0">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Payslip</span>
                  <span className="text-sm font-normal text-muted-foreground">
                    {f.payDate ? format(new Date(f.payDate), "MMM d, yyyy") : ""}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <h3 className="text-xs uppercase tracking-wide text-muted-foreground mb-1">From</h3>
                    <p className="font-medium">{f.employerName}</p>
                    {f.employerEIN && <p className="text-sm text-muted-foreground">EIN: {f.employerEIN}</p>}
                    {f.employerAddress && <p className="text-sm">{f.employerAddress}</p>}
                    <p className="text-sm">
                      {[f.employerCity, f.employerState, f.employerZip].filter(Boolean).join(", ")}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-xs uppercase tracking-wide text-muted-foreground mb-1">To</h3>
                    <p className="font-medium">{f.employeeName}</p>
                    {f.employeeSSNLast4 && <p className="text-sm text-muted-foreground">SSN: ***-**-{f.employeeSSNLast4}</p>}
                    {f.employeeAddress && <p className="text-sm">{f.employeeAddress}</p>}
                    <p className="text-sm">
                      {[f.employeeCity, f.employeeState, f.employeeZip].filter(Boolean).join(", ")}
                    </p>
                  </div>
                </div>

                <Separator />

                <div className="grid gap-2 sm:grid-cols-3 text-sm">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">Period start</p>
                    <p className="font-medium">{f.payPeriodStart ? format(new Date(f.payPeriodStart), "MMM d, yyyy") : "—"}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">Period end</p>
                    <p className="font-medium">{f.payPeriodEnd ? format(new Date(f.payPeriodEnd), "MMM d, yyyy") : "—"}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">Pay date</p>
                    <p className="font-medium">{f.payDate ? format(new Date(f.payDate), "MMM d, yyyy") : "—"}</p>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="text-sm font-semibold mb-2">Earnings</h3>
                  <Row label={`Hours @ ${fmt(parseFloat(f.hourlyRate) || 0)}`} value={f.regularHours} />
                  {parseFloat(f.overtimeHours) > 0 && (
                    <Row label={`Overtime hours @ ${fmt(parseFloat(f.overtimeRate) || 0)}`} value={f.overtimeHours} />
                  )}
                  {parseFloat(f.bonuses) > 0 && <Row label="Bonuses" value={fmt(parseFloat(f.bonuses))} />}
                  <Separator className="my-2" />
                  <Row label="Gross Pay" value={fmt(payslip.grossPay)} strong />
                </div>

                <div>
                  <h3 className="text-sm font-semibold mb-2">Deductions</h3>
                  <Row label="Social Security (6.2%)" value={fmt(payslip.employeeSocialSecurity)} />
                  <Row label="Medicare (1.45%)" value={fmt(payslip.employeeMedicare)} />
                  {payslip.federalIncomeTax > 0 && (
                    <Row label="Federal Income Tax" value={fmt(payslip.federalIncomeTax)} />
                  )}
                  {payslip.stateIncomeTax > 0 && (
                    <Row label="State Income Tax" value={fmt(payslip.stateIncomeTax)} />
                  )}
                  <Separator className="my-2" />
                  <Row label="Total Withheld" value={fmt(payslip.totalEmployeeTax)} strong />
                </div>

                <Separator />

                <div className="rounded-lg bg-secondary/30 p-4">
                  <Row label="Net Pay" value={fmt(payslip.netPay)} strong />
                </div>

                {f.venmoUsername && (
                  <p className="text-xs text-muted-foreground">Paid via Venmo to {f.venmoUsername}.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PayslipDetail;
