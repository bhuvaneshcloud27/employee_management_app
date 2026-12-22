import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { mockEmployeeApi } from '../../api/mockEmployeeApi';

export function EmployeeCreatePage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  async function handleCreate() {
    setSubmitting(true);
    const created = await mockEmployeeApi.create({
      firstName: 'Alex',
      lastName: 'Rivera',
      email: 'alex.rivera@company.com',
      role: 'Product Designer',
      department: 'Design',
      status: 'ACTIVE',
      startDate: '2026-12-21',
    });
    navigate(`/employees/${created.id}`);
  }

  return (
    <div>
      <h1>New Employee</h1>
      <button type="button" disabled={submitting} onClick={handleCreate}>
        {submitting ? 'Saving...' : 'Create Sample Employee'}
      </button>
      <Link to="/employees">Back to Directory</Link>
    </div>
  );
}