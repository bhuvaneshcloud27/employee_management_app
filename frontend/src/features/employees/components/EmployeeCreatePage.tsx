import { useNavigate } from 'react-router-dom';
import { useCreateEmployee } from '../api/queries';
import { EmployeeForm } from '../components/EmployeeForm';
import type { CreateEmployeeInput } from '../types/employee-api';

export function EmployeeCreatePage() {
  const navigate = useNavigate();
  const createEmployee = useCreateEmployee();

  async function handleCreate(payload: CreateEmployeeInput) {
    const created = await createEmployee.mutateAsync(payload);
    navigate(`/employees/${created.id}`);
  }

  return (
    <div>
      <h1>New Employee</h1>
      <EmployeeForm
        submitLabel="Create Employee"
        isSubmitting={createEmployee.isPending}
        serverError={createEmployee.error}
        onSubmit={handleCreate}
        onCancel={() => navigate('/employees')}
      />
    </div>
  );
}