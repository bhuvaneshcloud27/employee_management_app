import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  useDeleteEmployee,
  useEmployee,
  useUpdateEmployeeStatus,
} from '../api/queries';
import { ApiError, type EmploymentStatus } from '../types/employee-api';

type ProfileTab = 'overview' | 'job';

export function EmployeeProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<ProfileTab>('overview');
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const { data: employee, isLoading, isError, refetch } = useEmployee(id);
  const updateStatus = useUpdateEmployeeStatus(id ?? '');
  const deleteEmployee = useDeleteEmployee();

  if (isLoading) return <p>Loading profile...</p>;

  if (isError || !employee) {
    return (
      <div>
        <p>Employee not found.</p>
        <Link to="/employees">Back to Directory</Link>
      </div>
    );
  }

  async function handleStatusChange(nextStatus: EmploymentStatus) {
    if (!employee) return;
    await updateStatus.mutateAsync({
      status: nextStatus,
      version: employee.version,
    });
  }

  async function handleDelete() {
    if (!employee) return;
    await deleteEmployee.mutateAsync(employee.id);
    navigate('/employees');
  }

  const statusConflict =
    updateStatus.error instanceof ApiError && updateStatus.error.status === 409;

  return (
    <div>
      <Link to="/employees">← Back to Directory</Link>

      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          margin: '1rem 0',
        }}
      >
        <div>
          <h1>
            {employee.firstName} {employee.lastName}
          </h1>
          <p>
            {employee.role} · {employee.department} · <strong>{employee.status}</strong>
          </p>
        </div>

        <Link to={`/employees/${employee.id}/edit`}>Edit Profile</Link>
      </header>

      {statusConflict && (
        <div role="alert" style={{ marginBottom: '1rem', color: '#b91c1c' }}>
          <span>This record was modified elsewhere. </span>
          <button type="button" onClick={() => refetch()}>
            Reload Latest
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="hr-tabs" role="tablist" style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'overview'}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'job'}
          onClick={() => setActiveTab('job')}
        >
          Job & Status
        </button>
      </div>

      {activeTab === 'overview' && (
        <dl className="hr-tab" style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '0.5rem' }}>
          <dt>Email</dt>
          <dd>{employee.email}</dd>
          <dt>Start Date</dt>
          <dd>{employee.startDate}</dd>
          <dt>Manager ID</dt>
          <dd>{employee.managerId ?? '—'}</dd>
          <dt>Record Version</dt>
          <dd>{employee.version}</dd>
        </dl>
      )}

      {activeTab === 'job' && (
        <div  className="hr-tab" style={{ display: 'grid', gap: '1rem', maxWidth: '420px' }}>
          <div>
            <h3>Change Status</h3>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {(['ACTIVE', 'ON_LEAVE', 'TERMINATED'] as const).map((statusOption) => (
                <button
                  key={statusOption}
                  type="button"
                  disabled={updateStatus.isPending || employee.status === statusOption}
                  onClick={() => handleStatusChange(statusOption)}
                >
                  Set {statusOption}
                </button>
              ))}
            </div>
          </div>

          <hr />

          <div>
            <h3>Terminate Employee</h3>
            {!confirmingDelete ? (
              <button
                type="button"
                disabled={deleteEmployee.isPending}
                onClick={() => setConfirmingDelete(true)}
              >
                Terminate Record
              </button>
            ) : (
              <div role="alertdialog" aria-label="Confirm termination">
                <p>Mark this employee as terminated?</p>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    disabled={deleteEmployee.isPending}
                    onClick={handleDelete}
                  >
                    {deleteEmployee.isPending ? 'Terminating...' : 'Confirm'}
                  </button>
                  <button
                    type="button"
                    disabled={deleteEmployee.isPending}
                    onClick={() => setConfirmingDelete(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}