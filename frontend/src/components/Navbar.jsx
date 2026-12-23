
import { Link, NavLink } from "react-router-dom";
import { Plane, Menu, X } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Destinations", path: "/destinations" },
    { name: "Hotels", path: "/hotels" },
    { name: "My Trips", path: "/my-trips" }
  ];

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <span className="brand-icon"><Plane size={22} /></span>
        Travel<span>ishq</span>
      </Link>

      <button
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation"
      >
        {menuOpen ? <X /> : <Menu />}
      </button>

      <nav className={menuOpen ? "nav-links open" : "nav-links"}>
        {navLinks.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            end={link.path === "/"}
            onClick={() => setMenuOpen(false)}
          >
            {link.name}
          </NavLink>
        ))}
        <Link
          to="/login"
          className="nav-login"
          onClick={() => setMenuOpen(false)}
        >
          Login
        </Link>
        <Link to="/create-trip">Create Trip</Link>
      </nav>
    </header>
  );
}
