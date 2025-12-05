import { Clock, Calculator } from "lucide-react";
const HeroSection = () => {
  return <section className="relative overflow-hidden py-12 md:py-16">
      {/* Background decoration */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute right-0 top-0 h-72 w-72 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-96 w-96 rounded-full bg-accent/5 blur-3xl" />
      </div>
      
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-3xl text-center">
          
          
          
          
          <p className="mb-8 text-lg text-muted-foreground md:text-xl">Calculate taxes, generate payslips</p>

          <div className="flex flex-wrap items-center justify-center gap-6 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4 text-primary" />
              <span>5-minute setup</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calculator className="h-4 w-4 text-primary" />
              <span>Accurate calculations</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              
              
            </div>
          </div>
        </div>
      </div>
    </section>;
};
export default HeroSection;