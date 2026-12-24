import { Navigate, useParams } from "react-router-dom";
import GoogleMap from "../../components/GoogleMap/GoogleMap";
import PageHero from "../../components/PageHero";
import DestinationStatus from "../../components/DestinationStatus";
import { useDestinations } from "../../context/DestinationContext";

function PlaceDetail() {
  const { placeId } = useParams();
  const {
    destinations,
    loading,
    error,
    reload
  } = useDestinations();
  const place = destinations.find((item) => item.slug === placeId);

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

  if (!loading && !error && !place) {
    return <Navigate to="/destinations" replace />;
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
        eyebrow={place.category}
        title={place.name}
        description={place.description}
        image={place.image}
        alt={place.name}
      />
      <section className="place-detail-section">
        <div className="container place-detail-layout">
          <div className="place-story">
            <p className="eyebrow">{place.state}</p>
            <h2>A closer look</h2>
            <p>{place.details}</p>
            <div className="place-facts">
              <div><span>Location</span><strong>{place.location}</strong></div>
              <div><span>District</span><strong>{place.district}</strong></div>
              <div><span>Best season</span><strong>{place.bestSeason}</strong></div>
            </div>
          </div>
          <GoogleMap place={place} />
        </div>
      </section>
      <section className="place-explore-section">
        <div className="container place-explore-grid">
          <article>
            <p className="eyebrow">Specialities</p>
            <h2>What makes it memorable</h2>
            <ul>
              {place.specialties.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </article>
          <article>
            <p className="eyebrow">Nearby attractions</p>
            <h2>Continue the journey</h2>
            <ul>
              {place.nearby.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </article>
        </div>
      </section>
      </main>
    </DestinationStatus>
  );
}

export default PlaceDetail;
