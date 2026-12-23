
import { Link } from "react-router-dom";
import {
  Search,
  MapPin,
  CalendarDays,
  Wallet,
  ArrowRight,
  Compass,
  Hotel,
  Route
} from "lucide-react";

const features = [
  {
    icon: <Compass />,
    title: "Explore Destinations",
    description: "Discover amazing places based on your interests and budget."
  },
  {
    icon: <Hotel />,
    title: "Find Your Stay",
    description: "Compare accommodation options and find a suitable hotel."
  },
  {
    icon: <Route />,
    title: "Smart Itineraries",
    description: "Organize attractions, restaurants and activities day by day."
  },
  {
    icon: <Wallet />,
    title: "Manage Your Budget",
    description: "Estimate trip costs and keep track of your expenses."
  }
];

export default function Home() {
  return (
    <main>
      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">YOUR JOURNEY, YOUR WAY</span>

          <h1>
            Explore more.
            <br />
            <span>Worry less.</span>
          </h1>

          <p>
            Discover destinations, plan your perfect itinerary,
            find stays and manage your entire travel budget
            in one place.
          </p>

          <Link to="/destinations" className="primary-button">
            Start Exploring <ArrowRight size={18} />
          </Link>
        </div>

        <div className="search-card">
          <h2>Plan your next adventure</h2>
          <p>Everything you need to start your journey.</p>

          <div className="search-fields">
            <div className="search-field">
              <MapPin />
              <div>
                <label>Destination</label>
                <span>Where do you want to go?</span>
              </div>
            </div>

            <div className="search-field">
              <CalendarDays />
              <div>
                <label>Travel dates</label>
                <span>Choose your dates</span>
              </div>
            </div>

            <div className="search-field">
              <Wallet />
              <div>
                <label>Budget</label>
                <span>Set your budget</span>
              </div>
            </div>
          </div>

          <Link to="/plan-trip" className="search-button">
            <Search size={18} /> Plan My Trip
          </Link>
        </div>
      </section>

      <section className="features-section">
        <div className="section-heading">
          <span className="eyebrow">TRAVEL MADE SIMPLE</span>
          <h2>Everything for your journey</h2>
          <p>One platform. Every part of your travel experience.</p>
        </div>

        <div className="feature-grid">
          {features.map((feature) => (
            <article className="feature-card" key={feature.title}>
              <div className="feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="cta-section">
        <h2>Your next adventure starts here.</h2>
        <p>Build a trip that fits your interests and your budget.</p>
        <Link to="/destinations" className="primary-button">
        <Link to="/create-trip" className="search-button"></Link>
          Explore Travelishq <ArrowRight size={18} />
        </Link>
      </section>
    </main>
  );
}
