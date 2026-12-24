import { Route, Routes } from "react-router-dom";
import BasePage from "./pages/BasePage";
import Home from "./pages/Home/Home";
import Culture from "./pages/Culture/Culture";
import Destinations from "./pages/Destinations/Destinations";
import States from "./pages/States/States";
import About from "./pages/About/About";
import Contact from "./pages/Contact/Contact";
import State from "./pages/States/State";
import PlaceDetail from "./pages/Place/PlaceDetail";
import Journey from "./pages/Journey/Journey";
import Planner from "./pages/Planner/Planner";
import Auth from "./pages/Auth/Auth";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Routes>
      <Route element={<BasePage />}>
        <Route path="/" element={<Home />} />
        <Route path="/culture" element={<Culture />} />
        <Route path="/destinations" element={<Destinations />} />
        <Route path="/states" element={<States />} />
        <Route path="/states/:stateId" element={<State />} />
        <Route path="/places/:placeId" element={<PlaceDetail />} />
        <Route path="/journey" element={<Journey />} />
        <Route path="/login" element={<Auth />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/planner" element={<Planner />} />
        </Route>
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<Home />} />
      </Route>
    </Routes>
  );
}

export default App;