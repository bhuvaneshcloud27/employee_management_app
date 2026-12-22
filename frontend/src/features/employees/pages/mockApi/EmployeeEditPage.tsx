import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { mockEmployeeApi } from '../../api/mockEmployeeApi';

export function EmployeeEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!id) return;
    setSaving(true);
    await mockEmployeeApi.update(id, { role: 'Staff Engineer' });
    navigate(`/employees/${id}`);
  }

  return (
    <div>
      <h1>Edit Employee #{id}</h1>
      <button type="button" disabled={saving} onClick={handleSave}>
        {saving ? 'Saving...' : 'Save Role Update'}
      </button>
      <Link to={`/employees/${id}`}>Cancel</Link>
    </div>
  );
}