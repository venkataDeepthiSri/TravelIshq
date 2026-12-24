import { Link, Navigate, useParams } from "react-router-dom";
import PageHero from "../../components/PageHero";
import DestinationStatus from "../../components/DestinationStatus";
import { useDestinations } from "../../context/DestinationContext";

const stateDetails = {
  telangana: {
    name: "Telangana",
    eyebrow: "The land of royal legacies",
    title: "Stories carved in stone",
    description: "Explore forts, dynasties and living traditions across Telangana.",
    intro: "From Hyderabad's monumental skyline to Warangal's Kakatiya gateways, Telangana rewards travellers with history at every scale.",
    image: "/images/golconda.jpg"
  },
  "andhra-pradesh": {
    name: "Andhra Pradesh",
    eyebrow: "The spirit of Andhra",
    title: "Art, temples and wide horizons",
    description: "Discover sacred architecture, cultural craft and dramatic landscapes across Andhra Pradesh.",
    intro: "Andhra Pradesh brings ancient temple art and vast natural scenery into a single, richly layered journey.",
    image: "/images/lepakshi-temple.jpg"
  }
};

function State() {
  const { stateId } = useParams();
  const {
    destinations,
    loading,
    error,
    reload
  } = useDestinations();
  const state = stateDetails[stateId];

  if (!state) {
    return <Navigate to="/states" replace />;
  }

  const places = destinations.filter((place) => place.state === state.name);

  return (
    <DestinationStatus
      loading={loading}
      error={error}
      empty={!destinations.length}
      reload={reload}
    >
      <main>
      <PageHero
        eyebrow={state.eyebrow}
        title={state.title}
        description={state.description}
        image={state.image}
        alt={state.name}
      />
      <section className="state-page-intro">
        <div className="container">
          <p className="eyebrow">{state.name}</p>
          <h2>{state.intro}</h2>
        </div>
      </section>
      <section className="state-page-places">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Places to begin with</p>
              <h2>Explore {state.name}</h2>
            </div>
            <p>Compact journeys through the places that define this region.</p>
          </div>
          <div className="destination-grid">
            {places.map((place) => (
              <article className="destination-card" key={place.id}>
                <div className="destination-card__media">
                  <img src={place.image} alt={place.name} loading="lazy" />
                  <span>{place.category}</span>
                </div>
                <div className="destination-card__body">
                  <p>{place.location}</p>
                  <h3>{place.name}</h3>
                  <span>{place.description}</span>
                  <Link to={`/places/${place.slug}`}>View place <span aria-hidden="true">→</span></Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      </main>
    </DestinationStatus>
  );
}

export default State;
