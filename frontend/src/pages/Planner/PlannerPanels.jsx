import { EMPTY_BOOKING } from "./constants";

export function TripPanel({
  destinations,
  trips,
  selectedTripId,
  setSelectedTripId,
  selectedTrip,
  tripForm,
  setTripForm,
  createTrip,
  deleteTrip,
  loading
}) {
  return (
    <div className="planner-grid">
      <section className="planner-card">
        <p className="eyebrow">Create a trip</p>
        <h2>Start planning</h2>
        <form className="planner-form" onSubmit={createTrip}>
          <label>
            Destination
            <select
              value={tripForm.destination_id}
              onChange={(event) => setTripForm({
                ...tripForm,
                destination_id: event.target.value
              })}
              required
            >
              <option value="">Select destination</option>
              {destinations.map((destination) => (
                <option key={destination.id} value={destination.id}>
                  {destination.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Trip name
            <input
              value={tripForm.trip_name}
              onChange={(event) => setTripForm({
                ...tripForm,
                trip_name: event.target.value
              })}
            />
          </label>
          <div className="planner-form__row">
            <label>
              Start date
              <input
                type="date"
                value={tripForm.start_date}
                onChange={(event) => setTripForm({
                  ...tripForm,
                  start_date: event.target.value
                })}
              />
            </label>
            <label>
              End date
              <input
                type="date"
                value={tripForm.end_date}
                onChange={(event) => setTripForm({
                  ...tripForm,
                  end_date: event.target.value
                })}
              />
            </label>
          </div>
          <div className="planner-form__row">
            <label>
              Travellers
              <input
                type="number"
                min="1"
                value={tripForm.number_of_travellers}
                onChange={(event) => setTripForm({
                  ...tripForm,
                  number_of_travellers: event.target.value
                })}
              />
            </label>
            <label>
              Budget
              <input
                type="number"
                min="0"
                step="0.01"
                value={tripForm.total_budget}
                onChange={(event) => setTripForm({
                  ...tripForm,
                  total_budget: event.target.value
                })}
              />
            </label>
          </div>
          <label>
            Interests
            <input
              value={tripForm.interests}
              onChange={(event) => setTripForm({
                ...tripForm,
                interests: event.target.value
              })}
              placeholder="history, temples, nature"
            />
          </label>
          <button type="submit" className="btn btn-gold" disabled={loading}>
            Create trip
          </button>
        </form>
      </section>

      <section className="planner-card">
        <p className="eyebrow">Your trips</p>
        <h2>{trips.length} trip{trips.length === 1 ? "" : "s"}</h2>
        <div className="planner-list">
          {trips.map((trip) => (
            <button
              type="button"
              className={trip.id === Number(selectedTripId) ? "active" : ""}
              key={trip.id}
              onClick={() => setSelectedTripId(String(trip.id))}
            >
              <strong>{trip.trip_name || `Trip ${trip.id}`}</strong>
              <span>
                {trip.start_date || "Dates not set"} ·
                {" "}{trip.number_of_travellers} travellers
              </span>
            </button>
          ))}
          {!trips.length && <p>No trips yet.</p>}
        </div>
        {selectedTrip && (
          <button
            type="button"
            className="planner-danger"
            onClick={deleteTrip}
            disabled={loading}
          >
            Delete selected trip
          </button>
        )}
      </section>
    </div>
  );
}

export function ItineraryPanel({
  selectedTrip,
  itineraries,
  generateItinerary,
  loading
}) {
  return (
    <section className="planner-card">
      <div className="planner-card__heading">
        <div>
          <p className="eyebrow">Daily itinerary</p>
          <h2>Activities and meals</h2>
        </div>
        <button
          type="button"
          className="btn btn-gold"
          onClick={generateItinerary}
          disabled={!selectedTrip || loading}
        >
          Generate itinerary
        </button>
      </div>
      <div className="planner-table">
        {itineraries.map((item) => (
          <article key={item.id}>
            <span>Day {item.day_number}</span>
            <strong>{item.activity_name}</strong>
            <small>
              {item.scheduled_time || "Time not set"} ·
              {" "}{item.activity_type || "Activity"}
            </small>
            <em>₹{Number(item.estimated_cost || 0).toFixed(2)}</em>
          </article>
        ))}
        {!itineraries.length && <p>No itinerary activities yet.</p>}
      </div>
    </section>
  );
}

export function BookingPanel({
  selectedTrip,
  bookingForm,
  setBookingForm,
  bookingItems,
  bookings,
  createBooking,
  cancelBooking,
  loading
}) {
  return (
    <div className="planner-grid">
      <section className="planner-card">
        <p className="eyebrow">Add a booking</p>
        <h2>Reserve an item</h2>
        <form className="planner-form" onSubmit={createBooking}>
          <label>
            Booking type
            <select
              value={bookingForm.booking_type}
              onChange={(event) => setBookingForm({
                ...EMPTY_BOOKING,
                booking_type: event.target.value
              })}
            >
              <option value="hotel">Hotel</option>
              <option value="transport">Transport</option>
              <option value="attraction">Attraction</option>
            </select>
          </label>
          <label>
            Item
            <select
              value={bookingForm.item_id}
              onChange={(event) => setBookingForm({
                ...bookingForm,
                item_id: event.target.value
              })}
              required
            >
              <option value="">Select item</option>
              {bookingItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name || item.provider || `Item ${item.id}`}
                </option>
              ))}
            </select>
          </label>
          <label>
            Booking date
            <input
              type="date"
              value={bookingForm.booking_date}
              onChange={(event) => setBookingForm({
                ...bookingForm,
                booking_date: event.target.value
              })}
              required
            />
          </label>
          <div className="planner-form__row">
            <label>
              Start date
              <input
                type="date"
                value={bookingForm.start_date}
                onChange={(event) => setBookingForm({
                  ...bookingForm,
                  start_date: event.target.value
                })}
              />
            </label>
            <label>
              End date
              <input
                type="date"
                value={bookingForm.end_date}
                onChange={(event) => setBookingForm({
                  ...bookingForm,
                  end_date: event.target.value
                })}
              />
            </label>
          </div>
          <div className="planner-form__row">
            <label>
              People
              <input
                type="number"
                min="1"
                value={bookingForm.number_of_people}
                onChange={(event) => setBookingForm({
                  ...bookingForm,
                  number_of_people: event.target.value
                })}
              />
            </label>
            <label>
              Total amount
              <input
                type="number"
                min="0"
                step="0.01"
                value={bookingForm.total_amount}
                onChange={(event) => setBookingForm({
                  ...bookingForm,
                  total_amount: event.target.value
                })}
                required
              />
            </label>
          </div>
          <button
            type="submit"
            className="btn btn-gold"
            disabled={!selectedTrip || loading}
          >
            Create booking
          </button>
        </form>
      </section>

      <section className="planner-card">
        <p className="eyebrow">Trip bookings</p>
        <h2>{bookings.length} booking{bookings.length === 1 ? "" : "s"}</h2>
        <div className="planner-list">
          {bookings.map((booking) => (
            <article key={booking.id}>
              <strong>
                {booking.booking_type} · {booking.booking_reference}
              </strong>
              <span>
                {booking.status} · ₹{Number(booking.total_amount).toFixed(2)}
              </span>
              {booking.status !== "cancelled" && (
                <button
                  type="button"
                  onClick={() => cancelBooking(booking.id)}
                >
                  Cancel
                </button>
              )}
            </article>
          ))}
          {!bookings.length && <p>No bookings yet.</p>}
        </div>
      </section>
    </div>
  );
}

export function ExpensePanel({
  selectedTrip,
  expenseForm,
  setExpenseForm,
  expenses,
  createExpense,
  loading
}) {
  const total = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount || 0),
    0
  );

  return (
    <div className="planner-grid">
      <section className="planner-card">
        <p className="eyebrow">Record expense</p>
        <h2>Add actual cost</h2>
        <form className="planner-form" onSubmit={createExpense}>
          <label>
            Category
            <input
              value={expenseForm.category}
              onChange={(event) => setExpenseForm({
                ...expenseForm,
                category: event.target.value
              })}
              required
            />
          </label>
          <label>
            Description
            <input
              value={expenseForm.description}
              onChange={(event) => setExpenseForm({
                ...expenseForm,
                description: event.target.value
              })}
            />
          </label>
          <div className="planner-form__row">
            <label>
              Amount
              <input
                type="number"
                min="0"
                step="0.01"
                value={expenseForm.amount}
                onChange={(event) => setExpenseForm({
                  ...expenseForm,
                  amount: event.target.value
                })}
                required
              />
            </label>
            <label>
              Expense date
              <input
                type="date"
                value={expenseForm.expense_date}
                onChange={(event) => setExpenseForm({
                  ...expenseForm,
                  expense_date: event.target.value
                })}
              />
            </label>
          </div>
          <button
            type="submit"
            className="btn btn-gold"
            disabled={!selectedTrip || loading}
          >
            Add expense
          </button>
        </form>
      </section>

      <section className="planner-card">
        <p className="eyebrow">Actual expenses</p>
        <h2>₹{total.toFixed(2)}</h2>
        <div className="planner-list">
          {expenses.map((expense) => (
            <article key={expense.id}>
              <strong>{expense.category}</strong>
              <span>{expense.description || "No description"}</span>
              <em>₹{Number(expense.amount).toFixed(2)}</em>
            </article>
          ))}
          {!expenses.length && <p>No expenses yet.</p>}
        </div>
      </section>
    </div>
  );
}

export function EstimatePanel({
  selectedTrip,
  estimateForm,
  setEstimateForm,
  estimateResult,
  options,
  calculateEstimate,
  loading
}) {
  return (
    <section className="planner-card">
      <p className="eyebrow">Trip cost estimate</p>
      <h2>Compare planned costs</h2>
      <form
        className="planner-form planner-form--wide"
        onSubmit={calculateEstimate}
      >
        <div className="planner-form__row">
          <label>
            Hotel
            <select
              value={estimateForm.hotel_id}
              onChange={(event) => setEstimateForm({
                ...estimateForm,
                hotel_id: event.target.value
              })}
              required
            >
              <option value="">Select hotel</option>
              {options.hotels.map((hotel) => (
                <option key={hotel.id} value={hotel.id}>
                  {hotel.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Transport
            <select
              value={estimateForm.transport_id}
              onChange={(event) => setEstimateForm({
                ...estimateForm,
                transport_id: event.target.value
              })}
              required
            >
              <option value="">Select transport</option>
              {options.transport.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.provider || item.transport_type}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="planner-form__row">
          <label>
            Start date
            <input
              type="date"
              value={estimateForm.start_date}
              onChange={(event) => setEstimateForm({
                ...estimateForm,
                start_date: event.target.value
              })}
              required
            />
          </label>
          <label>
            End date
            <input
              type="date"
              value={estimateForm.end_date}
              onChange={(event) => setEstimateForm({
                ...estimateForm,
                end_date: event.target.value
              })}
              required
            />
          </label>
        </div>
        <div className="planner-form__row">
          <label>
            Travellers
            <input
              type="number"
              min="1"
              value={estimateForm.number_of_travellers}
              onChange={(event) => setEstimateForm({
                ...estimateForm,
                number_of_travellers: event.target.value
              })}
            />
          </label>
          <label>
            Meals per day
            <input
              type="number"
              min="1"
              max="5"
              value={estimateForm.meals_per_day}
              onChange={(event) => setEstimateForm({
                ...estimateForm,
                meals_per_day: event.target.value
              })}
            />
          </label>
        </div>
        <label>
          Restaurant
          <select
            value={estimateForm.restaurant_id}
            onChange={(event) => setEstimateForm({
              ...estimateForm,
              restaurant_id: event.target.value
            })}
          >
            <option value="">No restaurant</option>
            {options.restaurants.map((restaurant) => (
              <option key={restaurant.id} value={restaurant.id}>
                {restaurant.name}
              </option>
            ))}
          </select>
        </label>
        <fieldset>
          <legend>Attractions</legend>
          {options.attractions.map((attraction) => (
            <label key={attraction.id}>
              <input
                type="checkbox"
                checked={estimateForm.attraction_ids.includes(
                  String(attraction.id)
                )}
                onChange={(event) => setEstimateForm({
                  ...estimateForm,
                  attraction_ids: event.target.checked
                    ? [
                      ...estimateForm.attraction_ids,
                      String(attraction.id)
                    ]
                    : estimateForm.attraction_ids.filter(
                      (id) => id !== String(attraction.id)
                    )
                })}
              />
              {attraction.name}
            </label>
          ))}
        </fieldset>
        <label>
          Planned budget
          <input
            type="number"
            min="0"
            step="0.01"
            value={estimateForm.total_budget}
            onChange={(event) => setEstimateForm({
              ...estimateForm,
              total_budget: event.target.value
            })}
          />
        </label>
        <button
          type="submit"
          className="btn btn-gold"
          disabled={!selectedTrip || loading}
        >
          Calculate estimate
        </button>
      </form>

      {estimateResult && (
        <div className="planner-estimate">
          <h3>{estimateResult.destination}</h3>
          <p>
            Total estimate:
            <strong>
              {" "}₹{Number(
                estimateResult.cost_summary.total_estimated_cost
              ).toFixed(2)}
            </strong>
          </p>
          <p>
            Accommodation: ₹{Number(
              estimateResult.cost_summary.accommodation_cost
            ).toFixed(2)}
          </p>
          <p>
            Transport: ₹{Number(
              estimateResult.cost_summary.transport_cost
            ).toFixed(2)}
          </p>
          <p>
            Food: ₹{Number(
              estimateResult.cost_summary.food_cost
            ).toFixed(2)}
          </p>
          <p>
            Sightseeing: ₹{Number(
              estimateResult.cost_summary.sightseeing_cost
            ).toFixed(2)}
          </p>
        </div>
      )}
    </section>
  );
}

export function DashboardPanel({ dashboard }) {
  if (!dashboard) {
    return (
      <section className="planner-card">
        <p>Select a trip to view its dashboard.</p>
      </section>
    );
  }

  return (
    <section className="planner-card">
      <p className="eyebrow">Trip dashboard</p>
      <h2>{dashboard.trip.trip_name || "Your trip"}</h2>
      <div className="planner-metrics">
        <article>
          <span>Planned budget</span>
          <strong>
            ₹{Number(dashboard.budget_summary.planned_budget).toFixed(2)}
          </strong>
        </article>
        <article>
          <span>Itinerary cost</span>
          <strong>
            ₹{Number(dashboard.budget_summary.itinerary_cost).toFixed(2)}
          </strong>
        </article>
        <article>
          <span>Booking cost</span>
          <strong>
            ₹{Number(dashboard.budget_summary.active_booking_cost).toFixed(2)}
          </strong>
        </article>
        <article>
          <span>Actual expenses</span>
          <strong>
            ₹{Number(dashboard.budget_summary.actual_expenses).toFixed(2)}
          </strong>
        </article>
      </div>
    </section>
  );
}
