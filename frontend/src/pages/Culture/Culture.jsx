import { Link } from "react-router-dom";
import DestinationStatus from "../../components/DestinationStatus";
import { useDestinations } from "../../context/DestinationContext";

const traditions = [
  {
    title: "Festivals",
    text: "From Bathukamma to Sankranti, seasonal rituals bring families and communities together."
  },
  {
    title: "Craft & art",
    text: "Kalamkari paintings, intricate textiles and temple artistry preserve generations of skill."
  },
  {
    title: "Food",
    text: "Regional flavours, festive recipes and timeless hospitality tell stories of the Telugu lands."
  }
];

function Culture() {
  const {
    destinations,
    loading,
    error,
    reload
  } = useDestinations();
  const feature = destinations.find((place) => place.name === "Gandikota") ?? destinations[0];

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
        <section className="culture-page-hero">
          <img src={feature.image} alt={feature.name} />
          <div className="culture-page-hero__copy">
            <p className="eyebrow">Living heritage</p>
            <h1>Culture, carried forward</h1>
            <p>Step into the festivals, craft, flavours and stories that give Telugu heritage its soul.</p>
          </div>
        </section>

        <section className="culture-page-intro">
          <div className="container culture-page-intro__layout">
            <div>
              <p className="eyebrow">More than monuments</p>
              <h2>Tradition is a living story</h2>
            </div>
            <p>
              Heritage lives in everyday gestures: a shared meal, a handwoven pattern,
              a temple rhythm or a festival celebrated beneath the open sky.
            </p>
          </div>
        </section>

        <section className="tradition-section">
          <div className="container">
            <div className="tradition-grid">
              {traditions.map((tradition, index) => (
                <article className="tradition-card" key={tradition.title}>
                  <span>0{index + 1}</span>
                  <h3>{tradition.title}</h3>
                  <p>{tradition.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="culture-page-cta">
          <div className="container">
            <p className="eyebrow">Begin your journey</p>
            <h2>Discover the places behind the stories</h2>
            <Link to="/#destinations" className="btn btn-gold">Explore destinations</Link>
          </div>
        </section>
      </main>
    </DestinationStatus>
  );
}

export default Culture;
