import { Link, useNavigate } from "react-router-dom";

export function EmployeeCreatePage(){

    const navigate = useNavigate();

    function handleSubmit(){
        // Replace with API mutation; navigate to created profile or list
        navigate('/employee/1');
    }

    return(
        <div>
            <h1>New Employee</h1>
            <button onClick={handleSubmit} >Save</button>
            <Link to="/employees" >Back to employees</Link>
        </div>
    )

}