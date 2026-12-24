import PageHero from "../../components/PageHero";
import DestinationStatus from "../../components/DestinationStatus";
import { useDestinations } from "../../context/DestinationContext";

function Contact() {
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
        eyebrow="Contact"
        title="Plan a meaningful journey"
        description="Tell us what you would like to explore and start shaping a heritage experience around your interests."
        image={destinations[3].image}
        alt={destinations[3].name}
      />
      <section className="page-section">
        <div className="container contact-layout">
          <div className="contact-copy">
            <p className="eyebrow">Write to us</p>
            <h2>We would love to hear from you</h2>
            <p>
              Share a destination, a cultural interest or a travel question.
              The form opens your email app with the enquiry details ready to send.
            </p>
            <div className="contact-note">
              <span>Travel focus</span>
              <strong>Telangana & Andhra Pradesh</strong>
            </div>
          </div>
          <form
            className="contact-form"
            action="mailto:hello@teluguheritage.com"
            method="post"
            encType="text/plain"
          >
            <label htmlFor="contact-name">Name</label>
            <input id="contact-name" name="name" type="text" required />
            <label htmlFor="contact-email">Email</label>
            <input id="contact-email" name="email" type="email" required />
            <label htmlFor="contact-interest">I am interested in</label>
            <select id="contact-interest" name="interest" defaultValue="">
              <option value="" disabled>Select a topic</option>
              <option value="Destinations">Destinations</option>
              <option value="Culture">Culture</option>
              <option value="Travel planning">Travel planning</option>
              <option value="Other">Other</option>
            </select>
            <label htmlFor="contact-message">Message</label>
            <textarea id="contact-message" name="message" rows="5" required />
            <button type="submit" className="btn btn-gold">Send enquiry</button>
          </form>
        </div>
      </section>
      </main>
    </DestinationStatus>
  );
}

export default Contact;
