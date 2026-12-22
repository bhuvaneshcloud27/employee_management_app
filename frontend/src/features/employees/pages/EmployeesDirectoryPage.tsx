import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { useEmployees } from '../api/queries';
import type {
  EmployeeSortField,
  EmploymentStatus,
  SortDirection,
} from '../types/employee-api';

const DEFAULT_SIZE = 20;

export function EmployeesDirectoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const urlSearch = searchParams.get('search') ?? '';
  const department = searchParams.get('department') ?? '';
  const status = (searchParams.get('status') ?? '') as EmploymentStatus | '';
  const page = Number(searchParams.get('page') ?? '0');
  const size = Number(searchParams.get('size') ?? String(DEFAULT_SIZE));
  const sortBy = (searchParams.get('sortBy') ?? 'lastName') as EmployeeSortField;
  const direction = (searchParams.get('direction') ?? 'ASC') as SortDirection;

  // Local state for instant typing, synced to URL after debounce
  const [searchInput, setSearchInput] = useState(urlSearch);
  const debouncedSearch = useDebouncedValue(searchInput, 300);

  useEffect(() => {
    if (debouncedSearch === urlSearch) return;
    updateParams({ search: debouncedSearch || undefined, page: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  function updateParams(patch: Record<string, string | number | undefined>) {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(patch)) {
      if (value === undefined || value === '') {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    }
    setSearchParams(next, { replace: true });
  }

  function handleSort(field: EmployeeSortField) {
    const nextDirection: SortDirection =
      sortBy === field && direction === 'ASC' ? 'DESC' : 'ASC';
    updateParams({ sortBy: field, direction: nextDirection, page: 0 });
  }

  const { data, isLoading, isFetching, isError, error } = useEmployees({
    search: urlSearch || undefined,
    department: department || undefined,
    status: status || undefined,
    page: Number.isNaN(page) ? 0 : page,
    size: Number.isNaN(size) ? DEFAULT_SIZE : size,
    sortBy,
    direction,
  });

  const employees = data?.content ?? [];
  const totalPages = data?.totalPages ?? 0;

  return (
    <div className="hr-page">
      <header className="hr-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 className="hr-title">Employees</h1>
        <Link className="hr-back-link" to="/employees/new">+ New Employee</Link>
      </header>

      {/* Filters */}
      <div className='hr-filters' style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', margin: '1rem 0' }}>
        <input
          type="search"
          placeholder="Search name, email, or role..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />

        <input
          type="text"
          placeholder="Department (e.g. Engineering)"
          value={department}
          onChange={(e) => updateParams({ department: e.target.value, page: 0 })}
        />

        <select
          value={status}
          onChange={(e) => updateParams({ status: e.target.value || undefined, page: 0 })}
        >
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="ON_LEAVE">On Leave</option>
          <option value="TERMINATED">Terminated</option>
        </select>

        {(urlSearch || department || status) && (
          <button
            type="button"
            onClick={() => {
              setSearchInput('');
              setSearchParams({}, { replace: true });
            }}
          >
            Clear filters
          </button>
        )}
      </div>

      {/* States */}
      {isLoading && <p className='hr-table-wrap--fetching'>Loading employees...</p>}

      {isError && (
        <div role="alert" style={{ color: '#b91c1c' }}>
          Failed to load employees: {error instanceof Error ? error.message : 'Unknown error'}
        </div>
      )}

      {!isLoading && !isError && employees.length === 0 && (
        <p>No employees match your current filters.</p>
      )}

      {/* Table */}
      {!isLoading && !isError && employees.length > 0 && (
        <>
          <table className="hr-table" style={{ width: '100%', borderCollapse: 'collapse', opacity: isFetching ? 0.65 : 1 }}>
            <thead>
              <tr>
                <th>
                  <button type="button" onClick={() => handleSort('lastName')}>
                    Name {sortBy === 'lastName' ? (direction === 'ASC' ? '↑' : '↓') : ''}
                  </button>
                </th>
                <th>
                  <button type="button" onClick={() => handleSort('email')}>
                    Email {sortBy === 'email' ? (direction === 'ASC' ? '↑' : '↓') : ''}
                  </button>
                </th>
                <th>
                  <button type="button" onClick={() => handleSort('department')}>
                    Department {sortBy === 'department' ? (direction === 'ASC' ? '↑' : '↓') : ''}
                  </button>
                </th>
                <th>
                  <button type="button" onClick={() => handleSort('role')}>
                    Role {sortBy === 'role' ? (direction === 'ASC' ? '↑' : '↓') : ''}
                  </button>
                </th>
                <th>
                  <button type="button" onClick={() => handleSort('status')}>
                    Status {sortBy === 'status' ? (direction === 'ASC' ? '↑' : '↓') : ''}
                  </button>
                </th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp.id}>
                  <td>
                    <Link to={`/employees/${emp.id}`}>
                      {emp.firstName} {emp.lastName}
                    </Link>
                  </td>
                  <td>{emp.email}</td>
                  <td>{emp.department}</td>
                  <td>{emp.role}</td>
                  <td>{emp.status}</td>
                  <td>
                    <Link to={`/employees/${emp.id}/edit`}>Edit</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination */}
          <div className="hr-pagination" style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginTop: '1rem' }}>
            <button
              type="button"
              disabled={page <= 0}
              onClick={() => updateParams({ page: page - 1 })}
            >
              Previous
            </button>
            <span>
              Page {page + 1} of {Math.max(totalPages, 1)} ({data?.totalElements ?? 0} total)
            </span>
            <button
              type="button"
              disabled={page + 1 >= totalPages}
              onClick={() => updateParams({ page: page + 1 })}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}