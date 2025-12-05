import { Link, useLocation } from "react-router-dom";
import { Calculator, ArrowLeft, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

const Header = () => {
  const location = useLocation();
  const isHomePage = location.pathname === "/";

  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          {!isHomePage && (
            <Button variant="ghost" size="icon" asChild className="mr-2">
              <Link to="/">
                <ArrowLeft className="h-5 w-5" />
              </Link>
            </Button>
          )}
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary shadow-md">
              <Calculator className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-foreground">NannyTax</h1>
              <p className="text-xs text-muted-foreground">Household Payroll Made Simple</p>
            </div>
          </Link>
        </div>
        <nav className="flex items-center gap-4">
          {!isHomePage && (
            <Button variant="outline" size="sm" asChild>
              <Link to="/">
                <Home className="mr-2 h-4 w-4" />
                Home
              </Link>
            </Button>
          )}
          <a href="#" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Resources
          </a>
        </nav>
      </div>
    </header>
  );
};

export default Header;
