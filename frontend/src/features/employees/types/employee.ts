export type EmploymentStatus = "ACTIVE" | "ON_LEAVE" | "TERMINATED";

export interface Employee{
    id:string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    department: string;
    status: EmploymentStatus;
    startDate: string;
}

export type CreateEmployeeInput = Omit<Employee, 'id'>;
export type UpdateEmployeeInput = Partial<CreateEmployeeInput>;