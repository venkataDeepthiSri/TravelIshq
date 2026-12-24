import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DestinationStatus from "../../components/DestinationStatus";
import { useDestinations } from "../../context/DestinationContext";

const nodePositions = [
  { left: "50%", top: "46%" },
  { left: "23%", top: "24%" },
  { left: "76%", top: "23%" },
  { left: "18%", top: "74%" },
  { left: "79%", top: "74%" }
];

const routeModes = ["Nearby", "Same district", "Similar"];
const routeModeDescriptions = {
  Nearby: "Prioritizes places close to your current story.",
  "Same district": "Keeps the route within the same district.",
  Similar: "Finds places with a similar kind of experience."
};

function getRelatedPlaces(destinations, place, mode) {
  return destinations
    .filter((item) => item.id !== place.id)
    .map((item) => {
      const nearbyMatch = place.nearby.includes(item.name);
      const districtMatch = item.district === place.district;
      const typeMatch = item.type === place.type;
      const stateMatch = item.state === place.state;
      const relation = mode === "Nearby"
        ? (nearbyMatch ? "Nearby" : "Suggested")
        : mode === "Same district"
          ? (districtMatch ? "Same district" : "Nearby region")
          : (typeMatch ? "Similar experience" : "New experience");
      const score = mode === "Nearby"
        ? (nearbyMatch ? 5 : 0) + (districtMatch ? 2 : 0)
        : mode === "Same district"
          ? (districtMatch ? 5 : 0) + (stateMatch ? 2 : 0)
          : (typeMatch ? 5 : 0) + (stateMatch ? 2 : 0);
      return {
        place: item,
        relation,
        score
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(({ place: item, relation }) => ({ ...item, relation }));
}

function Journey() {
  const {
    destinations,
    loading,
    error,
    reload
  } = useDestinations();
  const [currentPlaceId, setCurrentPlaceId] = useState(null);
  const [questMode, setQuestMode] = useState("Nearby");
  const [discovered, setDiscovered] = useState(() => new Set());
  const currentPlace = destinations.find(
    (place) => place.id === currentPlaceId
  ) ?? destinations[0];
  const relatedPlaces = useMemo(
    () => currentPlace
      ? getRelatedPlaces(destinations, currentPlace, questMode)
      : [],
    [destinations, currentPlace, questMode]
  );
  const journeyPlaces = [currentPlace, ...relatedPlaces];
  const xp = discovered.size * 120;
  const questGoal = 3;
  const questProgress = Math.min(discovered.size, questGoal);
  const nextPlace = relatedPlaces.find((place) => !discovered.has(place.id)) ?? relatedPlaces[0];

  const selectPlace = (place) => {
    setCurrentPlaceId(place.id);
    setDiscovered((previous) => {
      const next = new Set(previous);
      next.add(place.id);
      return next;
    });
  };

  const moveToNext = () => {
    if (nextPlace) selectPlace(nextPlace);
  };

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
      <main className="journey-page">
      <section className="journey-stage">
        <img
          key={currentPlace.id}
          className="journey-stage__image"
          src={currentPlace.image}
          alt=""
          aria-hidden="true"
        />
        <div className="journey-stage__shade" />
        <div className="journey-stage__header">
          <div>
            <p className="eyebrow">Heritage quest</p>
            <h1>Follow a story.<br />Find the next place.</h1>
          </div>
          <div className="journey-hud">
            <div className="journey-hud__quest">
              <span>Quest progress</span>
              <strong>{questProgress} of {questGoal} places</strong>
              <div><i style={{ width: `${(questProgress / questGoal) * 100}%` }} /></div>
            </div>
            <p><strong>{xp} XP</strong> earned</p>
          </div>
        </div>

        <div className="journey-controls">
          <p>Choose how places connect</p>
          <span className="journey-mode-description" aria-live="polite">
            {routeModeDescriptions[questMode]}
          </span>
          <div className="journey-modes" role="group" aria-label="Choose journey route">
            {routeModes.map((mode) => (
              <button
                type="button"
                key={mode}
                className={questMode === mode ? "active" : ""}
                aria-pressed={questMode === mode}
                onClick={() => setQuestMode(mode)}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="journey-map" aria-label="Interactive nearby places map">
          <div className="journey-map__orbit journey-map__orbit--one" />
          <div className="journey-map__orbit journey-map__orbit--two" />
          <svg className="journey-map__routes" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {nodePositions.slice(1).map((position, index) => (
              <line
                key={index}
                x1="50"
                y1="46"
                x2={position.left.replace("%", "")}
                y2={position.top.replace("%", "")}
                className={index === 0 ? "active" : ""}
              />
            ))}
          </svg>
          {journeyPlaces.map((place, index) => {
            const position = nodePositions[index];
            const active = place.id === currentPlace.id;
            const found = discovered.has(place.id);
            return (
              <button
                type="button"
                className={`journey-node${active ? " active" : ""}`}
                style={position}
                key={place.id}
                data-journey-node={place.id}
                aria-pressed={active}
                aria-label={`${place.name}, ${place.relation ?? "starting point"}`}
                onClick={() => selectPlace(place)}
              >
                <span>{active ? "YOU ARE HERE" : found ? "FOUND" : "TAP TO EXPLORE"}</span>
                <strong>{place.name}</strong>
                <small>{place.relation ?? "Starting point"}</small>
              </button>
            );
          })}
        </div>

        <div className="journey-console">
          <div className="journey-console__copy">
            <p className="eyebrow">Now exploring · {currentPlace.district}</p>
            <h2>{currentPlace.name}</h2>
            <p>{currentPlace.description}</p>
            <div className="journey-clue">
              <span>What to look for</span>
              <strong>{currentPlace.specialties[0]}</strong>
            </div>
            <div className="journey-console__actions">
              <Link to={`/places/${currentPlace.slug}`}>Read full story</Link>
              {nextPlace && (
                <button type="button" onClick={moveToNext}>
                  Explore {nextPlace.name} <span aria-hidden="true">→</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
      </main>
    </DestinationStatus>
  );
}

export default Journey;
