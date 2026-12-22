import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { mockEmployeeApi } from '../../api/mockEmployeeApi';
import type { Employee } from '../../types/employee';

export function EmployeeProfilePage() {
  const { id } = useParams();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    mockEmployeeApi.getById(id).then((data) => {
      setEmployee(data);
      setLoading(false);
    });
  }, [id]);

  if (loading) return <p>Loading...</p>;
  if (!employee) return <p>Employee not found.</p>;

  return (
    <div>
      <h1>
        {employee.firstName} {employee.lastName}
      </h1>
      <p>{employee.email} · {employee.department} · {employee.status}</p>
      <Link to={`/employees/${employee.id}/edit`}>Edit</Link>
      <Link to="/employees">Back to Directory</Link>
    </div>
  );
}