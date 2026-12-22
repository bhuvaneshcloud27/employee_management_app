import { createBrowserRouter, Link, Navigate, RouterProvider } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { EmployeesDirectoryPage } from '../features/employees/pages/EmployeesDirectoryPage';
import { EmployeeCreatePage } from '../features/employees/pages/EmployeeCreatePage';
import { EmployeeProfilePage } from '../features/employees/pages/EmployeeProfilePage';
import { EmployeeEditPage } from '../features/employees/pages/EmployeeEditPage';

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/employees" replace /> },
      { path: 'employees', element: <EmployeesDirectoryPage /> },
      { path: 'employees/new', element: <EmployeeCreatePage /> },
      { path: 'employees/:id', element: <EmployeeProfilePage /> },
      { path: 'employees/:id/edit', element: <EmployeeEditPage /> },
      {
        path: '*',
        element: (
          <div>
            <h1>Page not found</h1>
            <Link to="/employees">Go to Employees</Link>
          </div>
        ),
      },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}