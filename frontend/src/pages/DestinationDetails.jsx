
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../services/api";

export default function DestinationDetails() {
  const { id } = useParams();

  const [destination, setDestination] = useState(null);
  const [attractions, setAttractions] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [transport, setTransport] = useState([]);
  const [restaurants, setRestaurants] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      setError("");

      try {
        const [
          destinationResponse,
          attractionResponse,
          hotelResponse,
          transportResponse,
          restaurantResponse
        ] = await Promise.all([
          API.get(`/destinations/${id}`),
          API.get(`/attractions/destination/${id}`),
          API.get(`/hotels/recommendations/${id}`),
          API.get(`/transport/recommendations/${id}`),
          API.get(`/restaurants/destination/${id}`)
        ]);

        setDestination(destinationResponse.data);
        setAttractions(attractionResponse.data);
        setHotels(hotelResponse.data);
        setTransport(transportResponse.data);
        setRestaurants(restaurantResponse.data);

      } catch (err) {
        console.error("Destination details error:", err);
        setError(
          err.response?.data?.detail ||
          "Unable to load destination details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  if (loading) {
    return <p className="page-message">Loading destination details...</p>;
  }

  if (error) {
    return <p className="page-message error-message">{error}</p>;
  }

  if (!destination) {
    return <p className="page-message">Destination not found.</p>;
  }

  return (
    <main className="destinations-page">

      {/* Destination Information */}
      <section className="destination-detail-hero">
        {destination.image_url && (
          <img src={destination.image_url} alt={destination.name} />
        )}

        <div>
          <span className="eyebrow">EXPLORE DESTINATION</span>
          <h1>{destination.name}</h1>

          <p>
            {[destination.city, destination.state, destination.country]
              .filter(Boolean)
              .join(", ")}
          </p>

          <p>{destination.description}</p>

          {destination.best_time_to_visit && (
            <p>
              <strong>Best time to visit:</strong>{" "}
              {destination.best_time_to_visit}
            </p>
          )}

          {destination.average_budget != null && (
            <p>
              <strong>Average budget:</strong>{" "}
              ₹{destination.average_budget}
            </p>
          )}
        </div>
      </section>

      {/* Attractions */}
      <section className="attractions-section">
        <h2>Popular Attractions</h2>

        {attractions.length === 0 ? (
          <p>No attractions available yet.</p>
        ) : (
          <div className="destination-grid">
            {attractions.map((attraction) => (
              <article className="destination-card" key={attraction.id}>
                {attraction.image_url && (
                  <img src={attraction.image_url} alt={attraction.name} />
                )}

                <div className="destination-card-content">
                  <h3>{attraction.name}</h3>
                  <p>{attraction.category}</p>
                  <p>{attraction.description}</p>
                  <strong>Entry fee: ₹{attraction.entry_fee}</strong>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Hotels */}
      <section className="attractions-section">
        <h2>Recommended Hotels</h2>

        {hotels.length === 0 ? (
          <p>No hotels available for this destination.</p>
        ) : (
          <div className="destination-grid">
            {hotels.map((hotel) => (
              <article className="destination-card" key={hotel.id}>
                {hotel.image_url && (
                  <img src={hotel.image_url} alt={hotel.name} />
                )}

                <div className="destination-card-content">
                  <h3>{hotel.name}</h3>
                  <p>{hotel.category}</p>
                  <p>{hotel.address}</p>
                  <p>Rating: ⭐ {hotel.rating ?? "Not rated"}</p>
                  <strong>₹{hotel.price_per_night} / night</strong>

                  {hotel.amenities && (
                    <p>Amenities: {hotel.amenities}</p>
                  )}

                  {hotel.booking_url && (
                    <p>
                      <a href={hotel.booking_url} target="_blank" rel="noreferrer">
                        Visit booking website
                      </a>
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Restaurants */}
      <section className="attractions-section">
        <h2>Restaurants & Food</h2>

        {restaurants.length === 0 ? (
          <p>No restaurants available for this destination.</p>
        ) : (
          <div className="destination-grid">
            {restaurants.map((restaurant) => (
              <article className="destination-card" key={restaurant.id}>
                {restaurant.image_url && (
                  <img
                    src={restaurant.image_url}
                    alt={restaurant.name}
                  />
                )}

                <div className="destination-card-content">
                  <h3>{restaurant.name}</h3>

                  <p>Cuisine: {restaurant.cuisine}</p>

                  <p>Address: {restaurant.address}</p>

                  <p>Rating: ⭐ {restaurant.rating ?? "Not rated"}</p>

                  <p>
                    Vegetarian friendly:{" "}
                    {restaurant.is_vegetarian_friendly ? "Yes" : "No"}
                  </p>

                  <p>
                    Opening hours: {restaurant.opening_hours || "Not specified"}
                  </p>

                  <strong>
                    Average cost: ₹{restaurant.average_cost}
                  </strong>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Transport */}
      <section className="attractions-section">
        <h2>Available Transport</h2>

        {transport.length === 0 ? (
          <p>No transport options available.</p>
        ) : (
          <div className="destination-grid">
            {transport.map((option) => (
              <article className="destination-card" key={option.id}>
                <div className="destination-card-content">
                  <h3>{option.provider}</h3>
                  <p>Type: {option.transport_type}</p>
                  <p>From: {option.origin}</p>
                  <p>Duration: {option.duration}</p>

                  <strong>
                    Estimated cost: ₹{option.estimated_cost}
                  </strong>

                  {option.booking_url && (
                    <p>
                      <a href={option.booking_url} target="_blank" rel="noreferrer">
                        Visit booking website
                      </a>
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

    </main>
  );
}
