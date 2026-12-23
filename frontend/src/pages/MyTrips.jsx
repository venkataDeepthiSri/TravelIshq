import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

function MyTrips() {
  const navigate = useNavigate();

  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const response = await API.get("/dashboard/my-trips/");
        setTrips(response.data.trips || []);
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("access_token");
          navigate("/login");
        } else {
          setError(
            err.response?.data?.detail || "Unable to load your trips."
          );
        }
      } finally {
        setLoading(false);
      }
    };

    fetchTrips();
  }, [navigate]);

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatMoney = (amount) => {
    return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
  };

  if (loading) {
    return <div className="trips-message">Loading your trips...</div>;
  }

  return (
    <div className="my-trips-page">
      <div className="my-trips-header">
        <div>
          <h1>My Trips</h1>
          <p>All your journeys, together in one place.</p>
        </div>

        <Link to="/create-trip" className="new-trip-button">
          + Create New Trip
        </Link>
      </div>

      {error && <p className="form-error">{error}</p>}

      {!error && trips.length === 0 && (
        <div className="empty-trips">
          <h2>No trips planned yet!</h2>
          <p>Start planning your next adventure with Travelishq.</p>
          <Link to="/create-trip" className="new-trip-button">
            Plan Your First Trip
          </Link>
        </div>
      )}

      {trips.length > 0 && (
        <>
          <div className="trip-count">
            You have planned {trips.length} trip(s).
          </div>

          <div className="trips-grid">
            {trips.map((trip) => (
              <div className="trip-card" key={trip.trip_id}>
                <div className="trip-card-top">
                    <Link
  to={`/my-trips/${trip.trip_id}`}
  className="view-trip-button"
>
  View Trip Details →
</Link>

                  <span className="trip-label">YOUR JOURNEY</span>
                  <span className="trip-destination">
                    {trip.destination}
                  </span>
                </div>

                <h2>{trip.trip_name}</h2>

                <p className="trip-date">
                  {formatDate(trip.start_date)} –{" "}
                  {formatDate(trip.end_date)}
                </p>

                <div className="trip-info-grid">
                  <div>
                    <span>Travellers</span>
                    <strong>{trip.number_of_travellers}</strong>
                  </div>

                  <div>
                    <span>Budget</span>
                    <strong>{formatMoney(trip.total_budget)}</strong>
                  </div>

                  <div>
                    <span>Activities</span>
                    <strong>{trip.itinerary_activity_count}</strong>
                  </div>

                  <div>
                    <span>Bookings</span>
                    <strong>{trip.booking_count}</strong>
                  </div>
                </div>

                <div className="trip-budget">
                  <div>
                    <span>Actual Expenses</span>
                    <strong>{formatMoney(trip.actual_expenses)}</strong>
                  </div>

                  <div>
                    <span>Budget Remaining</span>
                    <strong>
                      {formatMoney(trip.remaining_budget_after_actual_expenses)}
                    </strong>
                  </div>
                </div>

                <div className="trip-interests">
                  <strong>Interests:</strong>{" "}
                  {Array.isArray(trip.interests)
                    ? trip.interests.join(", ")
                    : trip.interests || "Not specified"}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default MyTrips;