import { useEffect, useState } from "react";
import API from "../services/api";
import { Link } from "react-router-dom";
export default function Destinations() {
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDestinations = async () => {
      try {
        const response = await API.get("/destinations/");
        setDestinations(response.data);
      } catch (err) {
        console.error("Destination fetch error:", err);
        setError("Unable to load destinations. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchDestinations();
  }, []);

  if (loading) {
    return <p className="page-message">Loading destinations...</p>;
  }

  if (error) {
    return <p className="page-message error-message">{error}</p>;
  }

  return (
    <main className="destinations-page">
      <div className="section-heading">
        <span className="eyebrow">DISCOVER INDIA</span>
        <h1>Explore Destinations</h1>
        <p>Find your next favourite place to visit.</p>
      </div>

      {destinations.length === 0 ? (
        <p className="page-message">No destinations found.</p>
      ) : (
        <div className="destination-grid">
          {destinations.map((destination) => (
            <Link
  to={`/destinations/${destination.id}`}
  className="destination-card"
  key={destination.id}
  style={{ textDecoration: "none", color: "inherit" }}
>
              {destination.image_url ? (
                <img
                  src={destination.image_url}
                  alt={destination.name}
                />
              ) : (
                <div className="destination-placeholder">
                  <span>Explore {destination.name}</span>
                </div>
              )}

              <div className="destination-card-content">
                <h2>{destination.name}</h2>
                <p>
                  {[destination.city, destination.state, destination.country]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                <p>{destination.description || "Discover this destination."}</p>

                {destination.average_budget != null && (
                  <strong>
                    Average budget: ₹{destination.average_budget}
                  </strong>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}