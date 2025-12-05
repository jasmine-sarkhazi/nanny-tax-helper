import { useState } from "react";
import { format } from "date-fns";
import { CalendarIcon, User, DollarSign, Clock, Building, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/hooks/use-toast";

export interface EmployeeData {
  name: string;
  startDate: Date | undefined;
  hourlyRate: string;
  withholdFederalTax: boolean;
  withholdStateTax: boolean;
}

export interface EmployerData {
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  ein: string;
}

interface EmployeeFormProps {
  onSubmit: (employee: EmployeeData, employer: EmployerData) => void;
}

const EmployeeForm = ({ onSubmit }: EmployeeFormProps) => {
  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [hourlyRate, setHourlyRate] = useState("");
  const [withholdFederalTax, setWithholdFederalTax] = useState(true);
  const [withholdStateTax, setWithholdStateTax] = useState(true);

  const [employerName, setEmployerName] = useState("");
  const [employerAddress, setEmployerAddress] = useState("");
  const [employerCity, setEmployerCity] = useState("");
  const [employerState, setEmployerState] = useState("");
  const [employerZip, setEmployerZip] = useState("");
  const [employerEIN, setEmployerEIN] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter the employee's name.",
        variant: "destructive",
      });
      return;
    }

    if (!startDate) {
      toast({
        title: "Missing Information",
        description: "Please select a start date.",
        variant: "destructive",
      });
      return;
    }

    if (!hourlyRate || parseFloat(hourlyRate) <= 0) {
      toast({
        title: "Missing Information",
        description: "Please enter a valid hourly rate.",
        variant: "destructive",
      });
      return;
    }

    const employeeData = { name, startDate, hourlyRate, withholdFederalTax, withholdStateTax };
    const employerData = {
      name: employerName,
      address: employerAddress,
      city: employerCity,
      state: employerState,
      zip: employerZip,
      ein: employerEIN,
    };

    onSubmit(employeeData, employerData);
    
    toast({
      title: "Information Saved",
      description: "You can now generate a payslip.",
    });
  };

  return (
    <Card variant="elevated" className="animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5 text-primary" />
          Employee Information
        </CardTitle>
        <CardDescription>
          Enter the details about your household employee
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium">
              Employee Name
            </Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="name"
                placeholder="Enter full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium">Start Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !startDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {startDate ? format(startDate, "PPP") : <span>Select start date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={startDate}
                  onSelect={setStartDate}
                  initialFocus
                  className="pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label htmlFor="hourlyRate" className="text-sm font-medium">
              Hourly Rate
            </Label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="hourlyRate"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
                className="pl-10"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Enter the gross hourly wage for your employee
            </p>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/30 p-4">
            <div className="space-y-0.5">
              <Label htmlFor="withhold-federal-tax" className="text-sm font-medium">
                Withhold Federal Income Tax
              </Label>
              <p className="text-xs text-muted-foreground">
                Toggle federal income tax withholding from employee pay.
              </p>
            </div>
            <Switch
              id="withhold-federal-tax"
              checked={withholdFederalTax}
              onCheckedChange={setWithholdFederalTax}
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/30 p-4">
            <div className="space-y-0.5">
              <Label htmlFor="withhold-state-tax" className="text-sm font-medium">
                Withhold State Income Tax
              </Label>
              <p className="text-xs text-muted-foreground">
                Toggle state income tax withholding from employee pay.
              </p>
            </div>
            <Switch
              id="withhold-state-tax"
              checked={withholdStateTax}
              onCheckedChange={setWithholdStateTax}
            />
          </div>

          <Separator />

          {/* Employer Information Section */}
          <div className="space-y-4">
            <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Building className="h-4 w-4 text-primary" />
              Employer Information
            </h4>
            
            <div className="space-y-2">
              <Label htmlFor="employerName" className="text-sm font-medium">
                Employer Name
              </Label>
              <div className="relative">
                <Building className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="employerName"
                  placeholder="Your name or business name"
                  value={employerName}
                  onChange={(e) => setEmployerName(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="employerEIN" className="text-sm font-medium">
                EIN (Optional)
              </Label>
              <Input
                id="employerEIN"
                placeholder="XX-XXXXXXX"
                value={employerEIN}
                onChange={(e) => setEmployerEIN(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="employerAddress" className="text-sm font-medium">
                Street Address
              </Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="employerAddress"
                  placeholder="123 Main Street"
                  value={employerAddress}
                  onChange={(e) => setEmployerAddress(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="grid gap-4 grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="employerCity" className="text-sm font-medium">
                  City
                </Label>
                <Input
                  id="employerCity"
                  placeholder="City"
                  value={employerCity}
                  onChange={(e) => setEmployerCity(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="employerState" className="text-sm font-medium">
                  State
                </Label>
                <Input
                  id="employerState"
                  placeholder="State"
                  value={employerState}
                  onChange={(e) => setEmployerState(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="employerZip" className="text-sm font-medium">
                  ZIP Code
                </Label>
                <Input
                  id="employerZip"
                  placeholder="12345"
                  value={employerZip}
                  onChange={(e) => setEmployerZip(e.target.value)}
                />
              </div>
            </div>
          </div>

          <Button type="submit" className="w-full" size="lg">
            <Clock className="mr-2 h-4 w-4" />
            Save Details
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default EmployeeForm;
