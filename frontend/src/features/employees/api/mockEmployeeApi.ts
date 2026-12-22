import type {
  CreateEmployeeInput,
  Employee,
  UpdateEmployeeInput,
} from '../types/employee';

const STORAGE_KEY = 'hr_mock_employees_v1';

const SEED_EMPLOYEES: Employee[] = [
  {
    id: '1',
    firstName: 'Maya',
    lastName: 'Lin',
    email: 'maya.lin@company.com',
    role: 'Senior Engineer',
    department: 'Engineering',
    status: 'ACTIVE',
    startDate: '2024-03-11',
  },
  {
    id: '2',
    firstName: 'Liam',
    lastName: 'Patel',
    email: 'liam.patel@company.com',
    role: 'HR Coordinator',
    department: 'People',
    status: 'ON_LEAVE',
    startDate: '2025-01-20',
  },
];

function delay(ms = 200): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readStore(): Employee[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_EMPLOYEES));
    return [...SEED_EMPLOYEES];
  }
  return JSON.parse(raw) as Employee[];
}

function writeStore(employees: Employee[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
}

export const mockEmployeeApi = {
  async list(search?: string): Promise<Employee[]> {
    await delay();
    const items = readStore();
    if (!search?.trim()) return items;

    const q = search.toLowerCase();
    return items.filter(
      (e) =>
        `${e.firstName} ${e.lastName}`.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q),
    );
  },

  async getById(id: string): Promise<Employee | null> {
    await delay();
    return readStore().find((e) => e.id === id) ?? null;
  },

  async create(input: CreateEmployeeInput): Promise<Employee> {
    await delay();
    const items = readStore();
    const nextId = String(
      items.reduce((max, e) => Math.max(max, Number(e.id) || 0), 0) + 1,
    );
    const created: Employee = { id: nextId, ...input };
    writeStore([...items, created]);
    return created;
  },

  async update(id: string, input: UpdateEmployeeInput): Promise<Employee> {
    await delay();
    const items = readStore();
    const index = items.findIndex((e) => e.id === id);
    if (index === -1) throw new Error(`Employee ${id} not found`);

    const updated: Employee = { ...items[index], ...input };
    items[index] = updated;
    writeStore(items);
    return updated;
  },
};