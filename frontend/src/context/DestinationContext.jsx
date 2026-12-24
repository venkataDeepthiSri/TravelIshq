import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import { api } from "../services/api";

const DestinationContext = createContext(null);

function mapDestination(destination) {
  const location = destination.location
    || [destination.city, destination.state].filter(Boolean).join(", ");

  return {
    ...destination,
    slug: destination.slug,
    image: destination.image_url,
    location,
    district: destination.district || destination.city,
    category: destination.category || "Destination",
    type: destination.type || "Nature",
    details: destination.details || destination.description,
    specialties: destination.specialties || [],
    nearby: destination.nearby || [],
    bestSeason: destination.best_season
      || destination.best_time_to_visit
      || "Year-round"
  };
}

export function DestinationProvider({ children }) {
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDestinations = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const items = await api.destinations.list();
      setDestinations(items.map(mapDestination));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load destinations."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    api.destinations.list()
      .then((items) => {
        if (active) {
          setDestinations(items.map(mapDestination));
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Unable to load destinations."
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(() => ({
    destinations,
    loading,
    error,
    reload: loadDestinations
  }), [destinations, loading, error, loadDestinations]);

  return (
    <DestinationContext.Provider value={value}>
      {children}
    </DestinationContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useDestinations() {
  const context = useContext(DestinationContext);

  if (!context) {
    throw new Error(
      "useDestinations must be used inside DestinationProvider"
    );
  }

  return context;
}
