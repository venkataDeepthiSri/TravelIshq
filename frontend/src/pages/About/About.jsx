import { Link } from "react-router-dom";
import PageHero from "../../components/PageHero";
import DestinationStatus from "../../components/DestinationStatus";
import { useDestinations } from "../../context/DestinationContext";

const principles = [
  {
    title: "Preserve",
    text: "We bring the stories, architecture and traditions of Telugu lands into one thoughtful journey."
  },
  {
    title: "Connect",
    text: "We connect historic places with the living culture that continues around them."
  },
  {
    title: "Invite",
    text: "We make heritage approachable for curious travellers, families and first-time explorers."
  }
];

function About() {
  const {
    destinations,
    loading,
    error,
    reload
  } = useDestinations();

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
        eyebrow="About Telugu Heritage"
        title="Stories worth travelling for"
        description="A curated gateway to the places, traditions and people that keep Telugu heritage alive."
        image={destinations[2].image}
        alt={destinations[2].name}
      />
      <section className="page-section">
        <div className="container about-layout">
          <div>
            <p className="eyebrow">Our purpose</p>
            <h2>Heritage is more than a view</h2>
          </div>
          <div>
            <p className="about-lead">
              Telugu Heritage brings together the monuments, landscapes and cultural
              traditions of Telangana and Andhra Pradesh in a single, welcoming experience.
            </p>
            <p>
              Every destination is an invitation to look closer: to understand the hands,
              histories and communities that shaped it.
            </p>
          </div>
        </div>
      </section>
      <section className="principles-section">
        <div className="container">
          <div className="principles-grid">
            {principles.map((principle, index) => (
              <article className="principle-card" key={principle.title}>
                <span>0{index + 1}</span>
                <h3>{principle.title}</h3>
                <p>{principle.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="page-cta">
        <div className="container">
          <p className="eyebrow">Start exploring</p>
          <h2>Find your place in the story</h2>
          <Link to="/destinations" className="btn btn-gold">View destinations</Link>
        </div>
      </section>
      </main>
    </DestinationStatus>
  );
}

export default About;
