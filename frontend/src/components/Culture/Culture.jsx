import { Link } from "react-router-dom";

function Culture({ places }) {
  const feature = places.find((place) => place.name === "Gandikota") ?? places[0];

  return (
    <section className="culture-section" id="culture">
      <div className="container culture-layout">
        <div className="culture-media">
          <img src={feature.image} alt={feature.name} loading="lazy" />
          <span>{feature.category}</span>
        </div>
        <div className="culture-copy">
          <p className="eyebrow">Beyond monuments</p>
          <h2>A culture that lives through generations</h2>
          <p>
            Discover the festivals, food, art and traditions of Telugu lands,
            where heritage is not only remembered but lived every day.
          </p>
          <Link to="/culture" className="btn btn-gold">Explore culture</Link>
        </div>
      </div>
    </section>
  );
}

export default Culture;
