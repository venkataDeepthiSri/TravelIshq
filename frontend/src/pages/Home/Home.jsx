import { useState } from "react";
import Hero from "../../components/Hero/Hero";
import States from "../../components/States/States";
import Destinations from "../Destinations/Destinations";
import Culture from "../../components/Culture/Culture";
import destinations from "../../data/destinations";

function Home() {
  const [activeState, setActiveState] = useState("All");
  const places = destinations.filter(
    (place) => activeState === "All" || place.state === activeState
  );

  return (
    <main>
      <Hero places={destinations} onExplore={setActiveState} />
      <States places={destinations} />
      <Destinations places={places} activeState={activeState} onFilter={setActiveState} />
      <Culture places={destinations} />
    </main>
  );
}

export default Home;
