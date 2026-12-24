import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <nav className="navbar navbar-expand-md navbar-dark" aria-label="Main navigation">
      <div className="container">
        <Link className="navbar-brand" to="/" aria-label="Telugu Heritage home">
          <span className="brand-mark">TH</span>
          <span>Telugu <em>Heritage</em></span>
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNav"
          aria-controls="mainNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="mainNav">
          <ul className="navbar-nav mx-auto">
            <li className="nav-item"><Link className="nav-link" to="/">Home</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/states">States</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/destinations">Destinations</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/journey">Journey</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/planner">Planner</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/culture">Culture</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/about">About</Link></li>
          </ul>
          {isAuthenticated ? (
            <div className="navbar-user">
              <span>{user?.name}</span>
              <button type="button" onClick={logout}>Logout</button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-gold btn-sm">Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
