
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

export default function CreateTrip() {
  const navigate = useNavigate();

  const [destinations, setDestinations] = useState([]);
  const [loadingDestinations, setLoadingDestinations] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    destination_id: "",
    trip_name: "",
    start_date: "",
    end_date: "",
    number_of_travellers: 1,
    total_budget: "",
    interests: ""
  });

  // Fetch available destinations
  useEffect(() => {
    const fetchDestinations = async () => {
      try {
        const response = await API.get("/destinations/");
        setDestinations(response.data);
      } catch (err) {
        console.error("Destination loading error:", err);
        setError("Unable to load destinations.");
      } finally {
        setLoadingDestinations(false);
      }
    };

    fetchDestinations();
  }, []);

  // Handle form inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Submit trip
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.destination_id) {
      setError("Please select a destination.");
      return;
    }

    if (formData.end_date <= formData.start_date) {
      setError("End date must be after the start date.");
      return;
    }

    const payload = {
      ...formData,
      destination_id: Number(formData.destination_id),
      number_of_travellers: Number(formData.number_of_travellers),
      total_budget: Number(formData.total_budget),
      interests: formData.interests
        .split(",")
        .map((interest) => interest.trim())
        .filter(Boolean)
    };

    try {
      setSubmitting(true);

      const response = await API.post("/trips/", payload);

      setSuccess("Your trip has been created successfully!");

      setTimeout(() => {
        navigate(`/my-trips`);
      }, 1200);

    } catch (err) {
      console.error("Trip creation error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to create your trip. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="create-trip-page">

      <div className="create-trip-heading">
        <span className="eyebrow">YOUR NEXT ADVENTURE</span>
        <h1>Create Your Trip</h1>
        <p>Tell us about your travel plans. We'll help organize the rest.</p>
      </div>

      <form className="create-trip-form" onSubmit={handleSubmit}>

        <div className="form-group">
          <label>Trip Name</label>
          <input
            type="text"
            name="trip_name"
            placeholder="Example: Araku Valley Adventure"
            value={formData.trip_name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Choose Destination</label>

          <select
            name="destination_id"
            value={formData.destination_id}
            onChange={handleChange}
            required
            disabled={loadingDestinations}
          >
            <option value="">
              {loadingDestinations
                ? "Loading destinations..."
                : "Select a destination"}
            </option>

            {destinations.map((destination) => (
              <option key={destination.id} value={destination.id}>
                {destination.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-row">

          <div className="form-group">
            <label>Start Date</label>
            <input
              type="date"
              name="start_date"
              value={formData.start_date}
              onChange={handleChange}
              min={new Date().toISOString().split("T")[0]}
              required
            />
          </div>

          <div className="form-group">
            <label>End Date</label>
            <input
              type="date"
              name="end_date"
              value={formData.end_date}
              onChange={handleChange}
              min={formData.start_date || new Date().toISOString().split("T")[0]}
              required
            />
          </div>

        </div>

        <div className="form-row">

          <div className="form-group">
            <label>Number of Travellers</label>
            <input
              type="number"
              name="number_of_travellers"
              min="1"
              max="50"
              value={formData.number_of_travellers}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Total Budget (₹)</label>
            <input
              type="number"
              name="total_budget"
              min="1"
              placeholder="Example: 15000"
              value={formData.total_budget}
              onChange={handleChange}
              required
            />
          </div>

        </div>

        <div className="form-group">
          <label>Travel Interests</label>
          <input
            type="text"
            name="interests"
            placeholder="Nature, Waterfalls, Photography"
            value={formData.interests}
            onChange={handleChange}
          />
          <small>Separate multiple interests using commas.</small>
        </div>

        {error && (
          <div className="form-error">{error}</div>
        )}

        {success && (
          <div className="form-success">{success}</div>
        )}

        <button
          type="submit"
          className="primary-button create-trip-button"
          disabled={submitting || loadingDestinations}
        >
          {submitting ? "Creating Trip..." : "Create My Trip"}
        </button>

      </form>
    </main>
  );
}
