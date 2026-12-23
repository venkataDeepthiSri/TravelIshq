
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import CreateTrip from "./pages/CreateTrip";
import Login from "./pages/Login";
import TripDetails from "./pages/TripDetails";
import MyTrips from "./pages/MyTrips";
import "./index.css";
import Destinations from "./pages/Destinations";
import DestinationDetails from "./pages/DestinationDetails";
export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/destinations" element={<Destinations />} />
        <Route path="/create-trip" element={<CreateTrip />} />
        <Route path="/login" element={<Login />} />
        <Route path="/my-trips" element={<MyTrips />} />
        <Route path="/my-trips/:id" element={<TripDetails />} />
        <Route
  path="/destinations/:id"
  element={<DestinationDetails />}
/>
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}
