import { Link, useNavigate, useParams } from "react-router-dom";

export function EmployeeEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  function handleMockSave() {
    navigate(`employee/${id}`);
  }

  return (
    <>
      <h1>Edit Employee #{id}</h1>
      <button onClick={handleMockSave}>Save</button>
      <Link to={`employees/${id}`}>Cancel</Link>
    </>
  );
}
