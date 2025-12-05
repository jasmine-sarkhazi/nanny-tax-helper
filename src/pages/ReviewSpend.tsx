import { DollarSign, TrendingUp, Calendar } from "lucide-react";
import Header from "@/components/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const ReviewSpend = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="py-8">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-4xl space-y-6">
            <Card variant="elevated">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Spending Overview
                </CardTitle>
                <CardDescription>
                  Track your household employee expenses over time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="rounded-lg border bg-secondary/30 p-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      This Month
                    </div>
                    <p className="mt-2 text-2xl font-bold">$0.00</p>
                  </div>
                  <div className="rounded-lg border bg-secondary/30 p-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <DollarSign className="h-4 w-4" />
                      Year to Date
                    </div>
                    <p className="mt-2 text-2xl font-bold">$0.00</p>
                  </div>
                  <div className="rounded-lg border bg-secondary/30 p-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <TrendingUp className="h-4 w-4" />
                      Total Payslips
                    </div>
                    <p className="mt-2 text-2xl font-bold">0</p>
                  </div>
                </div>
                <p className="mt-6 text-center text-muted-foreground">
                  No payslip records yet. Generate your first payslip to start tracking.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ReviewSpend;
