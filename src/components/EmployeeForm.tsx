import { useState } from "react";
import { format } from "date-fns";
import { CalendarIcon, User, DollarSign, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toast } from "@/hooks/use-toast";

export interface EmployeeData {
  name: string;
  startDate: Date | undefined;
  hourlyRate: string;
  withholdTaxes: boolean;
}

interface EmployeeFormProps {
  onSubmit: (data: EmployeeData) => void;
}

const EmployeeForm = ({ onSubmit }: EmployeeFormProps) => {
  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [hourlyRate, setHourlyRate] = useState("");
  const [withholdTaxes, setWithholdTaxes] = useState(true);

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

    onSubmit({ name, startDate, hourlyRate, withholdTaxes });
    
    toast({
      title: "Employee Information Saved",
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
              <Label htmlFor="withhold-taxes" className="text-sm font-medium">
                Withhold Taxes
              </Label>
              <p className="text-xs text-muted-foreground">
                Automatically calculate and withhold federal & state taxes
              </p>
            </div>
            <Switch
              id="withhold-taxes"
              checked={withholdTaxes}
              onCheckedChange={setWithholdTaxes}
            />
          </div>

          <Button type="submit" className="w-full" size="lg">
            <Clock className="mr-2 h-4 w-4" />
            Save Employee Details
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default EmployeeForm;
