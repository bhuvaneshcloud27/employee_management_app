import { Link, Outlet } from "react-router-dom";

export function AppLayout() {
  return (
    <>
      <div>
        <header>
          <nav>
            <Link to="/employees"></Link>
          </nav>
        </header>
        <main>
          <Outlet />
        </main>
      </div>
    </>
  );
}
