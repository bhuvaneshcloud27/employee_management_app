import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { mockEmployeeApi } from '../../api/mockEmployeeApi';
import type { Employee } from '../../types/employee';

export function EmployeesDirectoryPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    mockEmployeeApi.list().then((data) => {
      setEmployees(data);
      setLoading(false);
    });
  }, []);

  return (
    <div>
      <h1>Employees</h1>
      <Link to="/employees/new">Add Employee</Link>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <ul>
          {employees.map((emp) => (
            <li key={emp.id}>
              <Link to={`/employees/${emp.id}`}>
                {emp.firstName} {emp.lastName} — {emp.role}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}