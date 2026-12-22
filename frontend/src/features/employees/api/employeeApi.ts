import {
  ApiError,
  type CreateEmployeeInput,
  type Employee,
  type EmployeeListParams,
  type PagedResponse,
  type ProblemDetail,
  type UpdateEmployeeInput,
  type UpdateEmployeeStatusInput,
} from '../types/employee-api';

const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080').replace(
  /\/$/,
  '',
);

function buildEmployeeUrl(path: string, params?: EmployeeListParams): string {
  const url = new URL(`${BASE_URL}/api/v1/employees${path}`);

  if (params) {
    if (params.search?.trim()) url.searchParams.set('search', params.search.trim());
    if (params.department?.trim()) url.searchParams.set('department', params.department.trim());
    if (params.status) url.searchParams.set('status', params.status);
    if (params.page !== undefined) url.searchParams.set('page', String(params.page));
    if (params.size !== undefined) url.searchParams.set('size', String(params.size));
    if (params.sortBy) url.searchParams.set('sortBy', params.sortBy);
    if (params.direction) url.searchParams.set('direction', params.direction);
  }

  return url.toString();
}

async function request<T>(input: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  // Hook in Bearer/Basic auth here later if needed:
  // const token = getAccessToken();
  // if (token) headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(input, { ...init, headers });

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json') || contentType.includes('problem+json');
  const payload = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const problem =
      typeof payload === 'object' && payload !== null && 'title' in payload
        ? (payload as ProblemDetail)
        : undefined;
    const message =
      problem?.detail ??
      problem?.title ??
      (typeof payload === 'string' && payload ? payload : `Request failed (${response.status})`);

    throw new ApiError(response.status, message, problem);
  }

  return payload as T;
}

export const employeeApi = {
  list(params: EmployeeListParams = {}): Promise<PagedResponse<Employee>> {
    return request<PagedResponse<Employee>>(buildEmployeeUrl('', params));
  },

  getById(id: string | number): Promise<Employee> {
    return request<Employee>(buildEmployeeUrl(`/${id}`));
  },

  create(input: CreateEmployeeInput): Promise<Employee> {
    return request<Employee>(buildEmployeeUrl(''), {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  update(id: string | number, input: UpdateEmployeeInput): Promise<Employee> {
    return request<Employee>(buildEmployeeUrl(`/${id}`), {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  },

  updateStatus(id: string | number, input: UpdateEmployeeStatusInput): Promise<Employee> {
    return request<Employee>(buildEmployeeUrl(`/${id}/status`), {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
  },

  remove(id: string | number): Promise<void> {
    return request<void>(buildEmployeeUrl(`/${id}`), {
      method: 'DELETE',
    });
  },
};