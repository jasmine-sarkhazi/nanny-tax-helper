import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import EmployeeForm, { EmployeeData, EmployerData } from "@/components/EmployeeForm";

interface AddEmployeeProps {
  onSave: (employee: EmployeeData, employer: EmployerData) => void;
}

const AddEmployee = ({ onSave }: AddEmployeeProps) => {
  const navigate = useNavigate();

  const handleSubmit = (employee: EmployeeData, employer: EmployerData) => {
    onSave(employee, employer);
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="py-8">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-2xl">
            <EmployeeForm onSubmit={handleSubmit} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default AddEmployee;
