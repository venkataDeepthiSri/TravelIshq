import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import PageHero from "../../components/PageHero";
import DestinationStatus from "../../components/DestinationStatus";
import { useDestinations } from "../../context/DestinationContext";

const categories = ["All", "Temples", "Food", "Art & Craft", "Forts", "Nature"];
const districts = ["All districts", "Warangal", "Hyderabad", "Anantapur", "Kadapa"];

function Destinations() {
  const {
    destinations,
    loading,
    error,
    reload
  } = useDestinations();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [district, setDistrict] = useState("All districts");

  const filteredPlaces = useMemo(() => {
    const search = query.trim().toLowerCase();
    return destinations.filter((place) => {
      const matchesSearch = !search || [
        place.name,
        place.state,
        place.district,
        place.category,
        place.type,
        place.location
      ].some((value) => value.toLowerCase().includes(search));
      const matchesCategory = category === "All" || place.type === category;
      const matchesDistrict = district === "All districts" || place.district === district;
      return matchesSearch && matchesCategory && matchesDistrict;
    });
  }, [query, category, district, destinations]);

  const resetFilters = () => {
    setQuery("");
    setCategory("All");
    setDistrict("All districts");
  };

  if (!destinations.length) {
    return (
      <DestinationStatus
        loading={loading}
        error={error}
        empty
        reload={reload}
      >
        {null}
      </DestinationStatus>
    );
  }

  return (
    <DestinationStatus
      loading={loading}
      error={error}
      empty={!destinations.length}
      reload={reload}
    >
      <main>
      <PageHero
        eyebrow="Places to discover"
        title="Destinations with a story"
        description="Explore forts, temples and landscapes that reveal the living heritage of Telangana and Andhra Pradesh."
        image={destinations[0].image}
        alt={destinations[0].name}
      />
      <section className="page-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">The collection</p>
              <h2>Choose your journey</h2>
            </div>
            <p>From ancient architecture to dramatic natural landscapes, every place invites a closer look.</p>
          </div>
          <div className="destination-tools">
            <label className="destination-search">
              <span>Search places</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Name, state, district or category"
              />
            </label>
            <label className="destination-district">
              <span>District</span>
              <select value={district} onChange={(event) => setDistrict(event.target.value)}>
                {districts.map((option) => <option key={option}>{option}</option>)}
              </select>
            </label>
          </div>
          <div className="category-filter" role="group" aria-label="Filter by category">
            {categories.map((option) => (
              <button
                type="button"
                key={option}
                className={category === option ? "active" : ""}
                aria-pressed={category === option}
                onClick={() => setCategory(option)}
              >
                {option}
              </button>
            ))}
          </div>
          <div className="destination-results-meta">
            <p>{filteredPlaces.length} {filteredPlaces.length === 1 ? "place" : "places"} found</p>
            {(query || category !== "All" || district !== "All districts") && (
              <button type="button" onClick={resetFilters}>Clear filters</button>
            )}
          </div>
          <div className="destination-grid">
            {filteredPlaces.map((place) => (
              <article className="destination-card" key={place.id}>
                <div className="destination-card__media">
                  <img src={place.image} alt={place.name} loading="lazy" />
                  <span>{place.state === "Andhra Pradesh" ? "Andhra" : place.state}</span>
                </div>
                <div className="destination-card__body">
                  <p>{place.category}</p>
                  <h3>{place.name}</h3>
                  <span>{place.description}</span>
                  <Link to={`/places/${place.slug}`}>View place <span aria-hidden="true">→</span></Link>
                </div>
              </article>
            ))}
            {!filteredPlaces.length && (
              <p className="empty-state">No places match these filters. Try a broader search.</p>
            )}
          </div>
        </div>
      </section>
      <section className="page-cta">
        <div className="container">
          <p className="eyebrow">Need a starting point?</p>
          <h2>Explore the two Telugu states</h2>
          <Link to="/states" className="btn btn-gold">View states</Link>
        </div>
      </section>
      </main>
    </DestinationStatus>
  );
}

export default Destinations;
