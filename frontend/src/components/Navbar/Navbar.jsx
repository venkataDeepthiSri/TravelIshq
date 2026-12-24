import { Link } from "react-router-dom";

function Navbar() {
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
            <li className="nav-item"><Link className="nav-link" to="/culture">Culture</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/about">About</Link></li>
          </ul>
          <Link to="/contact" className="btn btn-gold btn-sm">Contact</Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
