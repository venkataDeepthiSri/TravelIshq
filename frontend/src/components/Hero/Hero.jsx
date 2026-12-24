import { Link } from "react-router-dom";

function Hero({ places, onExplore }) {
  const slides = places.slice(0, 3);
  const goToDestinations = (state) => {
    onExplore?.(state);
    document.getElementById("destinations")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="home" aria-label="Heritage highlights">
      <div id="heroCarousel" className="carousel slide carousel-fade" data-bs-ride="carousel">
        <div className="carousel-indicators">
          {slides.map((slide, index) => (
            <button
              key={slide.name}
              type="button"
              data-bs-target="#heroCarousel"
              data-bs-slide-to={index}
              className={index === 0 ? "active" : ""}
              aria-current={index === 0 ? "true" : undefined}
              aria-label={slide.name}
            />
          ))}
        </div>

        <div className="carousel-inner">
          {slides.map((slide, index) => (
            <div
              key={slide.name}
              className={`carousel-item hero-slide${index === 0 ? " active" : ""}`}
              data-bs-interval="6000"
            >
              <img
                src={slide.image}
                alt={slide.name}
                fetchPriority={index === 0 ? "high" : "auto"}
                loading={index === 0 ? "eager" : "lazy"}
              />
              <div className="carousel-caption">
                {index === 0 ? (
                  <div className="hero-intro">
                    <p className="hero-kicker">Telangana & Andhra Pradesh</p>
                    <h1>
                      <span className="hero-title-line">Two lands.</span>
                      <span className="hero-title-line hero-title-accent">One living heritage.</span>
                    </h1>
                    <p className="hero-description">
                      Explore forts, temples and landscapes across Telangana and Andhra Pradesh.
                    </p>
                    <div className="hero-state-links">
                      <Link to="/states/telangana">
                        <span>01</span>
                        <strong>Telangana</strong>
                        <small>Royal legacies & forts</small>
                      </Link>
                      <Link to="/states/andhra-pradesh">
                        <span>02</span>
                        <strong>Andhra Pradesh</strong>
                        <small>Temple art & horizons</small>
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="hero-place-copy">
                    <p className="hero-kicker">{slide.category}</p>
                    <h2 className="hero-place-title">{slide.name}</h2>
                    <p className="hero-description">{slide.description}</p>
                    <p className="hero-location">{slide.state}</p>
                    <button
                      type="button"
                      className="btn btn-gold me-3"
                      onClick={() => goToDestinations(slide.state)}
                    >
                      Explore {slide.state === "Andhra Pradesh" ? "Andhra" : slide.state}
                    </button>
                    <Link to="/states" className="link-light">View both states</Link>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <button
          className="carousel-control-prev"
          type="button"
          data-bs-target="#heroCarousel"
          data-bs-slide="prev"
        >
          <span className="carousel-control-prev-icon" aria-hidden="true" />
          <span className="visually-hidden">Previous slide</span>
        </button>
        <button
          className="carousel-control-next"
          type="button"
          data-bs-target="#heroCarousel"
          data-bs-slide="next"
        >
          <span className="carousel-control-next-icon" aria-hidden="true" />
          <span className="visually-hidden">Next slide</span>
        </button>
      </div>
    </section>
  );
}

export default Hero;
