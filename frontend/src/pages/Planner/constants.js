export const PLANNER_TABS = [
  "Trip",
  "Itinerary",
  "Bookings",
  "Expenses",
  "Estimate",
  "Dashboard"
];

export const EMPTY_OPTIONS = {
  attractions: [],
  hotels: [],
  restaurants: [],
  transport: []
};

export const EMPTY_TRIP = {
  destination_id: "",
  trip_name: "",
  start_date: "",
  end_date: "",
  number_of_travellers: 1,
  total_budget: "",
  interests: ""
};

export const EMPTY_BOOKING = {
  booking_type: "hotel",
  item_id: "",
  booking_date: "",
  start_date: "",
  end_date: "",
  number_of_people: 1,
  total_amount: ""
};

export const EMPTY_EXPENSE = {
  category: "",
  description: "",
  amount: "",
  expense_date: ""
};

export const EMPTY_ESTIMATE = {
  hotel_id: "",
  transport_id: "",
  restaurant_id: "",
  attraction_ids: [],
  start_date: "",
  end_date: "",
  number_of_travellers: 1,
  total_budget: "",
  meals_per_day: 2
};
