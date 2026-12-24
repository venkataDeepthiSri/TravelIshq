import { Link } from "react-router-dom";

const stateDetails = {
  Telangana: {
    number: "01",
    description: "Forts, dynasties and traditions shaped by centuries of royal legacy."
  },
  "Andhra Pradesh": {
    number: "02",
    description: "Sacred temples, living art and landscapes carved by ancient stories."
  }
};

function States({ places }) {
  return (
    <section className="states-section" id="states">
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Two states, one heritage</p>
            <h2>Explore the Telugu lands</h2>
          </div>
          <p>Choose a state and uncover places where every path has a story.</p>
        </div>
        <div className="state-grid">
          {Object.entries(stateDetails).map(([name, details]) => {
            const statePlaces = places.filter((place) => place.state === name);
            return (
              <Link
                className="state-card"
                key={name}
                to={`/states/${name === "Andhra Pradesh" ? "andhra-pradesh" : "telangana"}`}
              >
                <span className="state-number">{details.number}</span>
                <div>
                  <span className="state-count">{statePlaces.length} places to discover</span>
                  <h3>{name}</h3>
                  <p>{details.description}</p>
                  <span className="text-link">Explore state <span aria-hidden="true">→</span></span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default States;
