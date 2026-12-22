import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ApiError, type CreateEmployeeInput } from '../types/employee-api';
import {
  EMPTY_EMPLOYEE_FORM,
  employeeFormSchema,
  type EmployeeFormValues,
} from '../schemas/employeeSchema';

interface EmployeeFormProps {
  defaultValues?: EmployeeFormValues;
  submitLabel?: string;
  isSubmitting?: boolean;
  serverError?: unknown;
  onSubmit: (payload: CreateEmployeeInput) => Promise<void> | void;
  onCancel?: () => void;
}

export function EmployeeForm({
  defaultValues = EMPTY_EMPLOYEE_FORM,
  submitLabel = 'Save Employee',
  isSubmitting = false,
  serverError,
  onSubmit,
  onCancel,
}: EmployeeFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeFormSchema),
    defaultValues,
  });

  // Reset when defaultValues change (e.g. after reloading latest version on edit)
  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  // Map Spring Boot 400 ProblemDetail violations onto form fields
  useEffect(() => {
    if (!(serverError instanceof ApiError) || !serverError.problem?.violations) {
      return;
    }

    const allowedFields = new Set<keyof EmployeeFormValues>([
      'firstName',
      'lastName',
      'email',
      'role',
      'department',
      'status',
      'startDate',
      'managerId',
    ]);

    for (const [field, message] of Object.entries(serverError.problem.violations)) {
      if (allowedFields.has(field as keyof EmployeeFormValues)) {
        setError(field as keyof EmployeeFormValues, { type: 'server', message });
      }
    }
  }, [serverError, setError]);

  async function submitHandler(values: EmployeeFormValues) {
    await onSubmit({
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim(),
      role: values.role.trim(),
      department: values.department.trim(),
      status: values.status,
      startDate: values.startDate,
      managerId: values.managerId ? Number(values.managerId) : null,
    });
  }

  const topLevelError =
    serverError instanceof ApiError && !serverError.problem?.violations
      ? serverError.message
      : null;

  return (
    <form className='hr-form' onSubmit={handleSubmit(submitHandler)} noValidate>
      {topLevelError && (
        <div role="alert" style={{ color: '#b91c1c', marginBottom: '1rem' }}>
          {topLevelError}
        </div>
      )}

      <fieldset  className="hr-fieldset" disabled={isSubmitting} style={{ display: 'grid', gap: '0.75rem' }}>
        <legend>Personal Info</legend>

        <label>
          First Name
          <input className="hr-input" type="text" {...register('firstName')} />
          {errors.firstName && <span className="hr-field-error">{errors.firstName.message}</span>}
        </label>

        <label>
          Last Name
          <input className="hr-input" type="text" {...register('lastName')} />
          {errors.lastName && <span  className="hr-field-error" >{errors.lastName.message}</span>}
        </label>
      </fieldset>

      <fieldset className="hr-fieldset" disabled={isSubmitting} style={{ display: 'grid', gap: '0.75rem' }}>
        <legend>Contact Details</legend>

        <label>
          Email
          <input className="hr-input" type="email" {...register('email')} />
          {errors.email && <span  className="hr-field-error">{errors.email.message}</span>}
        </label>
      </fieldset>

      <fieldset className="hr-fieldset" disabled={isSubmitting} style={{ display: 'grid', gap: '0.75rem' }}>
        <legend>Job Assignment</legend>

        <label>
          Role
          <input className="hr-input" type="text" {...register('role')} />
          {errors.role && <span  className="hr-field-error">{errors.role.message}</span>}
        </label>

        <label>
          Department
          <input className="hr-input" type="text" {...register('department')} />
          {errors.department && <span  className="hr-field-error">{errors.department.message}</span>}
        </label>

        <label>
          Status
          <select className="hr-select" {...register('status')}>
            <option value="ACTIVE">Active</option>
            <option value="ON_LEAVE">On Leave</option>
            <option value="TERMINATED">Terminated</option>
          </select>
          {errors.status && <span  className="hr-field-error">{errors.status.message}</span>}
        </label>

        <label>
          Start Date
          <input className="hr-input" type="date" {...register('startDate')} />
          {errors.startDate && <span  className="hr-field-error">{errors.startDate.message}</span>}
        </label>

        <label>
          Manager ID (optional)
          <input className="hr-input" type="text" inputMode="numeric" {...register('managerId')} />
          {errors.managerId && <span  className="hr-field-error">{errors.managerId.message}</span>}
        </label>
      </fieldset>

      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
        <button className="hr-btn hr-btn--primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
        {onCancel && (
          <button className="hr-btn hr-btn--danger" type="button" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}