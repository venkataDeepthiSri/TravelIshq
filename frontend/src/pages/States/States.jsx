import { Link } from "react-router-dom";
import PageHero from "../../components/PageHero";
import DestinationStatus from "../../components/DestinationStatus";
import { useDestinations } from "../../context/DestinationContext";

function States() {
  const {
    destinations,
    loading,
    error,
    reload
  } = useDestinations();
  const states = [
    {
      name: "Telangana",
      number: "01",
      description: "Royal forts, dynastic histories and traditions shaped by centuries of layered culture.",
      image: destinations.find((place) => place.state === "Telangana")?.image
    },
    {
      name: "Andhra Pradesh",
      number: "02",
      description: "Sacred temples, living art and landscapes carved by ancient stories.",
      image: destinations.find(
        (place) => place.state === "Andhra Pradesh"
      )?.image
    }
  ];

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
        eyebrow="Two states, one heritage"
        title="The Telugu lands"
        description="Discover the distinct character, shared history and enduring traditions of Telangana and Andhra Pradesh."
        image={destinations[1].image}
        alt={destinations[1].name}
      />
      <section className="page-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Choose a region</p>
              <h2>Two journeys, one cultural soul</h2>
            </div>
            <p>Each state has its own rhythm. Explore both to see how heritage connects them.</p>
          </div>
          <div className="state-feature-grid">
            {states.map((state) => (
              <article className="state-feature" key={state.name}>
                <img src={state.image} alt="" loading="lazy" />
                <div className="state-feature__copy">
                  <span>{state.number}</span>
                  <h3>{state.name}</h3>
                  <p>{state.description}</p>
                  <Link to={`/states/${state.name === "Andhra Pradesh" ? "andhra-pradesh" : "telangana"}`}>
                    Explore {state.name} <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="page-cta">
        <div className="container">
          <p className="eyebrow">Keep exploring</p>
          <h2>Meet the culture behind the places</h2>
          <Link to="/culture" className="btn btn-gold">Explore culture</Link>
        </div>
      </section>
      </main>
    </DestinationStatus>
  );
}

export default States;
