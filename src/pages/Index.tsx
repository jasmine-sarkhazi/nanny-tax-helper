import { Link } from "react-router-dom";
import { UserPlus, FileText, TrendingUp, User, Building, DollarSign } from "lucide-react";
import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { EmployeeData, EmployerData } from "@/components/EmployeeForm";

interface IndexProps {
  employeeData: EmployeeData | null;
  employerData: EmployerData | null;
}

const Index = ({ employeeData, employerData }: IndexProps) => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="py-8">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-4xl space-y-8">
            {/* Summary Tables */}
            <div className="grid gap-6 md:grid-cols-2">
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
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead className="text-right">Hourly Rate</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">{employeeData.name}</TableCell>
                          <TableCell className="text-right">
                            <span className="flex items-center justify-end gap-1">
                              <DollarSign className="h-3 w-3" />
                              {employeeData.hourlyRate}
                            </span>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  ) : (
                    <p className="text-sm text-muted-foreground">No employee added yet</p>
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
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">{employerData.name}</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  ) : (
                    <p className="text-sm text-muted-foreground">No employer info added yet</p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Action Buttons */}
            <Card variant="elevated">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-3">
                  <Button asChild size="lg" className="h-auto flex-col gap-2 py-6">
                    <Link to="/add-employee">
                      <UserPlus className="h-6 w-6" />
                      <span>Add Employee</span>
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="secondary" className="h-auto flex-col gap-2 py-6">
                    <Link to="/generate-payslip">
                      <FileText className="h-6 w-6" />
                      <span>Generate Payslip</span>
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="outline" className="h-auto flex-col gap-2 py-6">
                    <Link to="/review-spend">
                      <TrendingUp className="h-6 w-6" />
                      <span>Review Spend</span>
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
