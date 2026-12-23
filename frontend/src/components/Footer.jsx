
import { Plane } from "lucide-react";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-brand">
        <Plane size={20} />
        <strong>Travelishq</strong>
      </div>
      <p>Discover places. Create memories. Travel smarter.</p>
      <span>© 2026 Travelishq. All rights reserved.</span>
    </footer>
  );
}
