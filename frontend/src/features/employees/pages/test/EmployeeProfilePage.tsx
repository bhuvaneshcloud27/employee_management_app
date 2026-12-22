import {Link, useParams} from 'react-router-dom';

export function EmployeeProfilePage(){

    const {id} = useParams();

    return(
        <>
            <h1>Employees #{id}</h1>
            <Link to={`/employee/${id}/edit`}>Edit</Link>
            <Link to="/employees">Back to employees</Link>
        </>
    )
}