import { Link, useNavigate } from 'react-router-dom';
import { useCreateEmployee } from '../api/queries';
import { EmployeeForm } from '../components/EmployeeForm';
import { EMPTY_EMPLOYEE_FORM } from '../schemas/employeeSchema';
import { ApiError, type CreateEmployeeInput } from '../types/employee-api';

export function EmployeeCreatePage() {
  const navigate = useNavigate();
  const createEmployee = useCreateEmployee();

  async function handleCreate(payload: CreateEmployeeInput) {
    const created = await createEmployee.mutateAsync(payload);
    navigate(`/employees/${created.id}`, { replace: true });
  }

  const genericError =
    createEmployee.error instanceof ApiError &&
    createEmployee.error.status !== 400 &&
    !createEmployee.error.problem?.violations
      ? createEmployee.error.message
      : createEmployee.error && !(createEmployee.error instanceof ApiError)
        ? 'Could not create employee. Please try again.'
        : null;

  return (
    <section>
      <div style={{ marginBottom: '0.75rem' }}>
        <Link to="/employees">← Back to Directory</Link>
      </div>

      <h1>Create Employee</h1>
      <p>Add a new employee record to the directory.</p>

      {genericError && (
        <div role="alert" style={{ color: '#b91c1c', marginBottom: '1rem' }}>
          {genericError}
        </div>
      )}

      <EmployeeForm
        defaultValues={EMPTY_EMPLOYEE_FORM}
        submitLabel="Create Employee"
        isSubmitting={createEmployee.isPending}
        serverError={createEmployee.error}
        onSubmit={handleCreate}
        onCancel={() => navigate('/employees')}
      />
    </section>
  );
}