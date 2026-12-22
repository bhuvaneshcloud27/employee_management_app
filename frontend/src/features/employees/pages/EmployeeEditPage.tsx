import { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useEmployee, useUpdateEmployee } from '../api/queries';
import { EmployeeForm } from '../components/EmployeeForm';
import type { EmployeeFormValues } from '../schemas/employeeSchema';
import { ApiError, type CreateEmployeeInput } from '../types/employee-api';

export function EmployeeEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    data: employee,
    isLoading,
    isError,
    error: loadError,
    refetch,
  } = useEmployee(id);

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
      managerId: employee.managerId != null ? String(employee.managerId) : '',
    };
  }, [employee]);

  async function handleUpdate(payload: CreateEmployeeInput) {
    if (!employee) return;

    await updateEmployee.mutateAsync({
      ...payload,
      version: employee.version,
    });

    navigate(`/employees/${employee.id}`, { replace: true });
  }

  if (!id) {
    return (
      <section>
        <p role="alert">Invalid employee ID.</p>
        <Link to="/employees">Back to Directory</Link>
      </section>
    );
  }

  if (isLoading) {
    return <p>Loading employee details...</p>;
  }

  if (isError || !employee) {
    const isNotFound = loadError instanceof ApiError && loadError.status === 404;

    return (
      <section>
        <p role="alert">
          {isNotFound ? 'Employee record was not found.' : 'Failed to load employee details.'}
        </p>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button type="button" onClick={() => refetch()}>
            Retry
          </button>
          <Link to="/employees">Back to Directory</Link>
        </div>
      </section>
    );
  }

  const isConflict =
    updateEmployee.error instanceof ApiError && updateEmployee.error.status === 409;

  return (
    <section>
      <div style={{ marginBottom: '0.75rem' }}>
        <Link to={`/employees/${employee.id}`}>← Back to Profile</Link>
      </div>

      <h1>
        Edit {employee.firstName} {employee.lastName}
      </h1>
      <p>Current version: {employee.version}</p>

      {isConflict && (
        <div
          role="alert"
          style={{
            border: '1px solid #b91c1c',
            padding: '0.75rem',
            marginBottom: '1rem',
            color: '#b91c1c',
          }}
        >
          <div>
            This employee was modified by someone else since you opened the form. Reload the
            latest version before saving again.
          </div>
          <button
            type="button"
            style={{ marginTop: '0.5rem' }}
            onClick={() => {
              updateEmployee.reset();
              refetch();
            }}
          >
            Reload Latest
          </button>
        </div>
      )}

      <EmployeeForm
        defaultValues={defaultValues}
        submitLabel="Save Changes"
        isSubmitting={updateEmployee.isPending}
        serverError={updateEmployee.error}
        onSubmit={handleUpdate}
        onCancel={() => navigate(`/employees/${employee.id}`)}
      />
    </section>
  );
}