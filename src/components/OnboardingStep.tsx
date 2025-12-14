import { Check, Circle, ExternalLink, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { OnboardingStep as OnboardingStepType } from "@/types/onboarding";
import { format } from "date-fns";

interface OnboardingStepProps {
  step: OnboardingStepType;
  stepNumber: number;
  onToggle: (stepId: string) => void;
}

export function OnboardingStep({ step, stepNumber, onToggle }: OnboardingStepProps) {
  const handleExternalClick = () => {
    if (step.externalUrl) {
      window.open(step.externalUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div
      className={cn(
        "rounded-lg border p-4 transition-all duration-200",
        step.completed 
          ? "border-success/30 bg-success/5" 
          : "border-border bg-card hover:border-primary/30"
      )}
    >
      <div className="flex items-start gap-4">
        {/* Checkbox */}
        <button
          onClick={() => onToggle(step.id)}
          className={cn(
            "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
            step.completed
              ? "border-success bg-success text-success-foreground"
              : "border-muted-foreground/30 hover:border-primary"
          )}
        >
          {step.completed ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <span className="text-xs font-medium text-muted-foreground">{stepNumber}</span>
          )}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className={cn(
              "font-medium",
              step.completed && "text-muted-foreground line-through"
            )}>
              {step.title}
            </h4>
            {step.required && !step.completed && (
              <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">
                Required
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{step.description}</p>
          <div className="mt-2 flex items-center gap-4 text-xs">
            <span className="text-muted-foreground">
              Due: {step.deadline}
            </span>
            {step.completedAt && (
              <span className="text-success">
                Completed: {format(step.completedAt, "MMM d, yyyy")}
              </span>
            )}
          </div>
        </div>

        {/* Action */}
        <div className="shrink-0">
          {step.internalRoute ? (
            <Button variant="ghost" size="sm" asChild>
              <Link to={step.internalRoute}>
                {step.completed ? 'Edit' : 'Start'}
                <ChevronRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          ) : step.externalUrl ? (
            <Button variant="ghost" size="sm" onClick={handleExternalClick}>
              {step.completed ? 'View' : 'Start'}
              <ExternalLink className="ml-1 h-4 w-4" />
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
