import { useState } from "react";
import Hero from "../../components/Hero/Hero";
import States from "../../components/States/States";
import Destinations from "../Destinations/Destinations";
import Culture from "../../components/Culture/Culture";
import DestinationStatus from "../../components/DestinationStatus";
import { useDestinations } from "../../context/DestinationContext";

function Home() {
  const [activeState, setActiveState] = useState("All");
  const {
    destinations,
    loading,
    error,
    reload
  } = useDestinations();
  const places = destinations.filter(
    (place) => activeState === "All" || place.state === activeState
  );

  return (
    <DestinationStatus
      loading={loading}
      error={error}
      empty={!destinations.length}
      reload={reload}
    >
      <main>
        <Hero places={destinations} onExplore={setActiveState} />
        <States places={destinations} />
        <Destinations
          places={places}
          activeState={activeState}
          onFilter={setActiveState}
        />
        <Culture places={destinations} />
      </main>
    </DestinationStatus>
  );
}

export default Home;
