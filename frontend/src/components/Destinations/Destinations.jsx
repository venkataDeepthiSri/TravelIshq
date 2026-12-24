import { Link } from "react-router-dom";

const filters = ["All", "Telangana", "Andhra Pradesh"];

function Destinations({ places, activeState, onFilter }) {
  return (
    <section className="destinations-section" id="destinations">
      <div className="container">
        <div className="section-heading destination-heading">
          <div>
            <p className="eyebrow">Places to discover</p>
            <h2>Explore destinations</h2>
          </div>
          <div className="filter-group" role="group" aria-label="Filter destinations">
            {filters.map((state) => (
              <button
                key={state}
                type="button"
                className={activeState === state ? "active" : ""}
                aria-pressed={activeState === state}
                onClick={() => onFilter(state)}
              >
                {state === "Andhra Pradesh" ? "Andhra" : state}
              </button>
            ))}
          </div>
        </div>

        <div className="destination-grid">
          {places.length ? (
            places.map((place) => (
              <article className="destination-card" key={place.id}>
                <div className="destination-card__media">
                  <img src={place.image} alt={place.name} loading="lazy" />
                  <span>{place.state === "Andhra Pradesh" ? "Andhra" : place.state}</span>
                </div>
                <div className="destination-card__body">
                  <p>{place.category}</p>
                  <h3>{place.name}</h3>
                  <span>{place.description}</span>
                  <Link to={`/places/${place.slug}`}>Discover more <span aria-hidden="true">→</span></Link>
                </div>
              </article>
            ))
          ) : (
            <p className="empty-state">No destinations available yet.</p>
          )}
        </div>
      </div>
    </section>
  );
}

export default Destinations;
