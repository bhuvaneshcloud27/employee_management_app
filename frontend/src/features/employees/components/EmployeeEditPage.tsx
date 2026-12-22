import { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useEmployee, useUpdateEmployee } from '../api/queries';
import { EmployeeForm } from '../components/EmployeeForm';
import { ApiError, type CreateEmployeeInput } from '../types/employee-api';
import type { EmployeeFormValues } from '../schemas/employeeSchema';

export function EmployeeEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: employee, isLoading, isError, refetch } = useEmployee(id);
  const updateEmployee = useUpdateEmployee(id ?? '');

  const defaultValues = useMemo<EmployeeFormValues | undefined>(() => {
    if (!employee) return undefined;
    return {
      firstName: employee.firstName,
      lastName: employee.lastName,
      email: employee.email,
      role: employee.role,
      department: employee.department,
      status: employee.status,
      startDate: employee.startDate,
      managerId: employee.managerId ? String(employee.managerId) : '',
    };
  }, [employee]);

  async function handleSave(payload: CreateEmployeeInput) {
    if (!employee) return;
    await updateEmployee.mutateAsync({ ...payload, version: employee.version });
    navigate(`/employees/${employee.id}`);
  }

  if (isLoading) return <p>Loading employee...</p>;
  if (isError || !employee) {
    return (
      <div>
        <p>Employee not found.</p>
        <Link to="/employees">Back to Directory</Link>
      </div>
    );
  }

  const isConflict =
    updateEmployee.error instanceof ApiError && updateEmployee.error.status === 409;

  return (
    <div>
      <h1>
        Edit {employee.firstName} {employee.lastName}
      </h1>

      {isConflict && (
        <div role="alert" style={{ marginBottom: '1rem' }}>
          <span>This record was updated by someone else. </span>
          <button type="button" onClick={() => refetch()}>
            Reload Latest
          </button>
        </div>
      )}

      <EmployeeForm
        defaultValues={defaultValues}
        submitLabel="Save Changes"
        isSubmitting={updateEmployee.isPending}
        serverError={updateEmployee.error}
        onSubmit={handleSave}
        onCancel={() => navigate(`/employees/${employee.id}`)}
      />
    </div>
  );
}