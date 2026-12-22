import { Link } from "react-router-dom";

export function EmployeesDirectoryPage(){

    return(
        <div>
            <h1>Employees List</h1>
            <Link to="/employees/new"></Link>
            <ul>
                <li>
                    <Link to="employee/1">Sample employee record</Link>
                </li>
            </ul>

        </div>
    )
}