import { useMemo } from "react";
import { Link } from "react-router-dom";
import { FileText, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { OnboardingStep } from "./OnboardingStep";
import { DEFAULT_ONBOARDING_STEPS } from "@/types/onboarding";
import { getStateResources } from "@/lib/stateResources";
import type { OnboardingStep as OnboardingStepType, OnboardingData } from "@/types/onboarding";
import type { EmployeeData, EmployerData } from "@/components/EmployeeForm";

interface OnboardingChecklistProps {
  employeeData: EmployeeData | null;
  employerData: EmployerData | null;
  onboardingData: OnboardingData;
  onToggleStep: (stepId: string) => void;
}

export function OnboardingChecklist({
  employeeData,
  employerData,
  onboardingData,
  onToggleStep,
}: OnboardingChecklistProps) {
  // Merge default steps with saved completion status and auto-detect completion
  const steps: OnboardingStepType[] = useMemo(() => {
    const stateResources = employerData?.state ? getStateResources(employerData.state) : null;

    return DEFAULT_ONBOARDING_STEPS.map((defaultStep) => {
      const savedStep = onboardingData.steps.find((s) => s.id === defaultStep.id);
      
      // Auto-detect completion for certain steps
      let autoCompleted = false;
      if (defaultStep.id === 'employer-info') {
        autoCompleted = !!(employerData?.name && employerData?.address);
      } else if (defaultStep.id === 'employee-info') {
        autoCompleted = !!(employeeData?.name && employeeData?.hourlyRate);
      }

      // Get dynamic external URLs for state-specific steps
      let externalUrl = defaultStep.externalUrl;
      if (defaultStep.id === 'new-hire-reporting' && stateResources) {
        externalUrl = stateResources.newHireReportingUrl;
      } else if (defaultStep.id === 'suta-registration' && stateResources) {
        externalUrl = stateResources.sutaRegistrationUrl;
      }

      return {
        ...defaultStep,
        externalUrl,
        completed: autoCompleted || savedStep?.completed || false,
        completedAt: autoCompleted ? (savedStep?.completedAt || new Date()) : savedStep?.completedAt,
      };
    });
  }, [employeeData, employerData, onboardingData.steps]);

  const completedCount = steps.filter((s) => s.completed).length;
  const totalCount = steps.length;
  const progressPercentage = (completedCount / totalCount) * 100;

  const requiredSteps = steps.filter((s) => s.required);
  const allRequiredComplete = requiredSteps.every((s) => s.completed);
  const allComplete = completedCount === totalCount;

  return (
    <div className="space-y-6">
      {/* Progress Header */}
      <Card variant="elevated">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            {allComplete ? (
              <CheckCircle2 className="h-5 w-5 text-success" />
            ) : (
              <FileText className="h-5 w-5 text-primary" />
            )}
            New Employee Onboarding
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Complete these steps before you can pay your employee
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">
                {completedCount} of {totalCount} complete
              </span>
              <span className="text-muted-foreground">{Math.round(progressPercentage)}%</span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* Steps List */}
      <div className="space-y-3">
        {steps.map((step, index) => (
          <OnboardingStep
            key={step.id}
            step={step}
            stepNumber={index + 1}
            onToggle={onToggleStep}
          />
        ))}
      </div>

      {/* Action Footer */}
      <Card className={allRequiredComplete ? "border-success/30 bg-success/5" : "border-warning/30 bg-warning/5"}>
        <CardContent className="py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {allRequiredComplete ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-success" />
                  <span className="text-sm font-medium">Ready to generate payslips!</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-5 w-5 text-warning" />
                  <span className="text-sm font-medium">
                    Complete required steps to unlock payroll
                  </span>
                </>
              )}
            </div>
            <Button 
              asChild 
              disabled={!allRequiredComplete}
              className={!allRequiredComplete ? "opacity-50 cursor-not-allowed" : ""}
            >
              <Link to={allRequiredComplete ? "/generate-payslip" : "#"}>
                <FileText className="h-4 w-4 mr-2" />
                Generate Payslip
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
