export type EmploymentStatus = 'ACTIVE' | 'ON_LEAVE' | 'TERMINATED';

export type SortDirection = 'ASC' | 'DESC';

export type EmployeeSortField =
  | 'id'
  | 'firstName'
  | 'lastName'
  | 'email'
  | 'role'
  | 'department'
  | 'status'
  | 'startDate'
  | 'createdAt';

export interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  department: string;
  status: EmploymentStatus;
  startDate: string; // YYYY-MM-DD
  managerId: number | null;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEmployeeInput {
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  department: string;
  status: EmploymentStatus;
  startDate: string;
  managerId: number | null;
}

export interface UpdateEmployeeInput extends CreateEmployeeInput {
  version: number;
}

export interface UpdateEmployeeStatusInput {
  status: EmploymentStatus;
  version: number;
}

export interface EmployeeListParams {
  search?: string;
  department?: string;
  status?: EmploymentStatus;
  page?: number;
  size?: number;
  sortBy?: EmployeeSortField;
  direction?: SortDirection;
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface ProblemDetail {
  type?: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  violations?: Record<string, string>;
}

export class ApiError extends Error {
  readonly status: number;
  readonly problem?: ProblemDetail;

  constructor(status: number, message: string, problem?: ProblemDetail) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.problem = problem;
  }
}