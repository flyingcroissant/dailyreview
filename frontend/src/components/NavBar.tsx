import { Link, useNavigate } from "react-router-dom";
import { logout } from "../api/client.js";

export default function NavBar() {
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="page-header">
      <h1>
        <Link to="/" style={{ color: "inherit", textDecoration: "none" }}>
          Daily Review
        </Link>
      </h1>
      <nav className="nav">
        <Link to="/">
          <button className="ghost">Today</button>
        </Link>
        <Link to="/history">
          <button className="ghost">History</button>
        </Link>
        <button className="ghost" onClick={handleLogout}>
          Sign out
        </button>
      </nav>
    </div>
  );
}
