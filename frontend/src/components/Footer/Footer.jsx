import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer id="contact">
      <div className="container footer-layout">
        <div className="footer-brand">
          <Link to="/">
            Telugu <em>Heritage</em>
          </Link>
          <p>Preserving stories. Celebrating heritage.</p>
        </div>
        <nav aria-label="Footer navigation">
          <Link to="/states">States</Link>
          <Link to="/destinations">Destinations</Link>
          <Link to="/journey">Journey</Link>
          <Link to="/culture">Culture</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </nav>
        <p className="footer-copy">© {new Date().getFullYear()} Telugu Heritage</p>
      </div>
    </footer>
  );
}

export default Footer;
