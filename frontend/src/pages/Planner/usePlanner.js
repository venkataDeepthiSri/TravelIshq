import { useEffect, useMemo, useState } from "react";
import { api } from "../../services/api";
import {
  EMPTY_BOOKING,
  EMPTY_ESTIMATE,
  EMPTY_EXPENSE,
  EMPTY_OPTIONS,
  EMPTY_TRIP
} from "./constants";

function getErrorMessage(error) {
  return error instanceof Error ? error.message : "Something went wrong.";
}

function toOptionalNumber(value) {
  return value === "" ? null : Number(value);
}

export function usePlanner() {
  const [tab, setTab] = useState("Trip");
  const [destinations, setDestinations] = useState([]);
  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState("");
  const [tripForm, setTripForm] = useState(EMPTY_TRIP);
  const [itineraries, setItineraries] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [bookingForm, setBookingForm] = useState(EMPTY_BOOKING);
  const [expenses, setExpenses] = useState([]);
  const [expenseForm, setExpenseForm] = useState(EMPTY_EXPENSE);
  const [dashboard, setDashboard] = useState(null);
  const [estimateForm, setEstimateForm] = useState(EMPTY_ESTIMATE);
  const [estimateResult, setEstimateResult] = useState(null);
  const [options, setOptions] = useState(EMPTY_OPTIONS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const selectedTrip = useMemo(
    () => trips.find((trip) => trip.id === Number(selectedTripId)),
    [selectedTripId, trips]
  );

  const selectedDestinationId = selectedTrip?.destination_id;

  useEffect(() => {
    let active = true;

    api.destinations.list()
      .then((items) => {
        if (active) {
          setDestinations(items);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(getErrorMessage(requestError));
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    api.trips.list()
      .then((items) => {
        if (active) {
          setTrips(items);
          setSelectedTripId((current) => (
            current || (items[0]?.id ? String(items[0].id) : "")
          ));
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(getErrorMessage(requestError));
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedDestinationId) {
      return;
    }

    let active = true;

    Promise.all([
      api.attractions.listByDestination(selectedDestinationId),
      api.hotels.listByDestination(selectedDestinationId),
      api.restaurants.listByDestination(selectedDestinationId),
      api.transport.listByDestination(selectedDestinationId)
    ])
      .then(([attractions, hotels, restaurants, transport]) => {
        if (active) {
          setOptions({ attractions, hotels, restaurants, transport });
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(getErrorMessage(requestError));
        }
      });

    return () => {
      active = false;
    };
  }, [selectedDestinationId]);

  useEffect(() => {
    if (!selectedTripId) {
      return;
    }

    let active = true;
    const tripId = Number(selectedTripId);

    Promise.all([
      api.itineraries.listByTrip(tripId),
      api.bookings.byTrip(tripId),
      api.expenses.listByTrip(tripId),
      api.dashboard.trip(tripId)
    ])
      .then(([tripItineraries, tripBookings, tripExpenses, tripDashboard]) => {
        if (active) {
          setItineraries(tripItineraries);
          setBookings(tripBookings);
          setExpenses(tripExpenses);
          setDashboard(tripDashboard);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(getErrorMessage(requestError));
        }
      });

    return () => {
      active = false;
    };
  }, [selectedTripId]);

  const refreshTripData = async (tripId) => {
    const [tripItineraries, tripBookings, tripExpenses, tripDashboard] =
      await Promise.all([
        api.itineraries.listByTrip(tripId),
        api.bookings.byTrip(tripId),
        api.expenses.listByTrip(tripId),
        api.dashboard.trip(tripId)
      ]);

    setItineraries(tripItineraries);
    setBookings(tripBookings);
    setExpenses(tripExpenses);
    setDashboard(tripDashboard);
  };

  const runAction = async (action, successMessage) => {
    setLoading(true);
    setError("");
    setNotice("");

    try {
      await action();
      setNotice(successMessage);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  const createTrip = (event) => {
    event.preventDefault();
    return runAction(async () => {
      const created = await api.trips.create({
        destination_id: Number(tripForm.destination_id),
        trip_name: tripForm.trip_name || null,
        start_date: tripForm.start_date || null,
        end_date: tripForm.end_date || null,
        number_of_travellers: Number(tripForm.number_of_travellers),
        total_budget: toOptionalNumber(tripForm.total_budget),
        interests: tripForm.interests || null
      });
      const updatedTrips = await api.trips.list();
      setTrips(updatedTrips);
      setSelectedTripId(String(created.id));
      setTripForm(EMPTY_TRIP);
    }, "Trip created.");
  };

  const deleteTrip = () => {
    if (!selectedTripId) {
      return Promise.resolve();
    }

    return runAction(async () => {
      await api.trips.delete(Number(selectedTripId));
      const updatedTrips = await api.trips.list();
      setTrips(updatedTrips);
      setSelectedTripId(
        updatedTrips[0]?.id ? String(updatedTrips[0].id) : ""
      );
    }, "Trip deleted.");
  };

  const generateItinerary = () => {
    if (!selectedTripId) {
      return Promise.resolve();
    }

    return runAction(async () => {
      await api.itineraries.generate(Number(selectedTripId));
      await refreshTripData(Number(selectedTripId));
    }, "Itinerary generated.");
  };

  const createBooking = (event) => {
    event.preventDefault();
    if (!selectedTripId) {
      return Promise.resolve();
    }

    return runAction(async () => {
      await api.bookings.create({
        trip_id: Number(selectedTripId),
        booking_type: bookingForm.booking_type,
        item_id: Number(bookingForm.item_id),
        booking_date: bookingForm.booking_date,
        start_date: bookingForm.start_date || null,
        end_date: bookingForm.end_date || null,
        number_of_people: Number(bookingForm.number_of_people),
        total_amount: Number(bookingForm.total_amount)
      });
      await refreshTripData(Number(selectedTripId));
      setBookingForm(EMPTY_BOOKING);
    }, "Booking created.");
  };

  const cancelBooking = (bookingId) => runAction(async () => {
    await api.bookings.cancel(bookingId);
    await refreshTripData(Number(selectedTripId));
  }, "Booking cancelled.");

  const createExpense = (event) => {
    event.preventDefault();
    if (!selectedTripId) {
      return Promise.resolve();
    }

    return runAction(async () => {
      await api.expenses.create({
        trip_id: Number(selectedTripId),
        category: expenseForm.category,
        description: expenseForm.description || null,
        amount: Number(expenseForm.amount),
        expense_date: expenseForm.expense_date || null
      });
      await refreshTripData(Number(selectedTripId));
      setExpenseForm(EMPTY_EXPENSE);
    }, "Expense added.");
  };

  const calculateEstimate = (event) => {
    event.preventDefault();
    if (!selectedTripId) {
      return Promise.resolve();
    }

    return runAction(async () => {
      const result = await api.estimates.trip({
        destination_id: selectedTrip.destination_id,
        hotel_id: Number(estimateForm.hotel_id),
        transport_id: Number(estimateForm.transport_id),
        restaurant_id: toOptionalNumber(estimateForm.restaurant_id),
        attraction_ids: estimateForm.attraction_ids.map(Number),
        start_date: estimateForm.start_date,
        end_date: estimateForm.end_date,
        number_of_travellers: Number(estimateForm.number_of_travellers),
        total_budget: toOptionalNumber(estimateForm.total_budget),
        meals_per_day: Number(estimateForm.meals_per_day)
      });
      setEstimateResult(result);
    }, "Estimate calculated.");
  };

  const bookingItems = bookingForm.booking_type === "hotel"
    ? options.hotels
    : bookingForm.booking_type === "transport"
      ? options.transport
      : options.attractions;

  return {
    tab,
    setTab,
    destinations,
    trips,
    selectedTripId,
    setSelectedTripId,
    selectedTrip,
    tripForm,
    setTripForm,
    itineraries,
    bookings,
    bookingForm,
    setBookingForm,
    bookingItems,
    expenses,
    expenseForm,
    setExpenseForm,
    dashboard,
    estimateForm,
    setEstimateForm,
    estimateResult,
    options,
    loading,
    error,
    notice,
    createTrip,
    deleteTrip,
    generateItinerary,
    createBooking,
    cancelBooking,
    createExpense,
    calculateEstimate
  };
}
