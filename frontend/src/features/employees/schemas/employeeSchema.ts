import { z } from 'zod';

const STATUS_VALUES = ['ACTIVE', 'ON_LEAVE', 'TERMINATED'] as const;

export const employeeFormSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, 'First name is required')
    .max(100, 'First name must be at most 100 characters'),
  lastName: z
    .string()
    .trim()
    .min(1, 'Last name is required')
    .max(100, 'Last name must be at most 100 characters'),
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Enter a valid email address')
    .max(255, 'Email must be at most 255 characters'),
  role: z
    .string()
    .trim()
    .min(1, 'Role is required')
    .max(120, 'Role must be at most 120 characters'),
  department: z
    .string()
    .trim()
    .min(1, 'Department is required')
    .max(120, 'Department must be at most 120 characters'),
  status: z.enum(STATUS_VALUES),
  startDate: z
    .string()
    .min(1, 'Start date is required')
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format')
    .refine(
      (value) => {
        const today = new Date().toISOString().slice(0, 10);
        return value <= today;
      },
      { message: 'Start date cannot be in the future' },
    ),
  managerId: z
    .string()
    .trim()
    .optional()
    .refine(
      (value) => !value || (/^\d+$/.test(value) && Number(value) > 0),
      { message: 'Manager ID must be a positive number' },
    ),
});

export type EmployeeFormValues = z.infer<typeof employeeFormSchema>;

export const EMPTY_EMPLOYEE_FORM: EmployeeFormValues = {
  firstName: '',
  lastName: '',
  email: '',
  role: '',
  department: '',
  status: 'ACTIVE',
  startDate: new Date().toISOString().slice(0, 10),
  managerId: '',
};