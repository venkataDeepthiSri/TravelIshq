import { PLANNER_TABS } from "./constants";
import {
  BookingPanel,
  DashboardPanel,
  EstimatePanel,
  ExpensePanel,
  ItineraryPanel,
  TripPanel
} from "./PlannerPanels";
import { usePlanner } from "./usePlanner";

function formatDate(date) {
  if (!date) return "Dates not set";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(new Date(`${date}T00:00:00`));
}

function Planner() {
  const planner = usePlanner();
  const selectedDestination = planner.destinations.find(
    (destination) => (
      destination.id === planner.selectedTrip?.destination_id
    )
  );

  return (
    <main className="planner-page">
      <section className="planner-hero">
        <div className="container">
          <div className="planner-hero__layout">
            <div>
              <p className="eyebrow">Travel workspace</p>
              <h1>Plan your complete journey</h1>
              <p>
                Keep every part of your trip in one calm, organized place.
              </p>
            </div>
            <div className="planner-hero__stats" aria-label="Planner overview">
              <div>
                <strong>{planner.trips.length}</strong>
                <span>Trips created</span>
              </div>
              <div>
                <strong>{planner.selectedTrip ? "1" : "0"}</strong>
                <span>Trip selected</span>
              </div>
              <div>
                <strong>{planner.tab}</strong>
                <span>Current workspace</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="planner-shell">
        <div className="container">
          <div className="planner-toolbar">
            <label>
              Selected trip
              <select
                value={planner.selectedTripId}
                onChange={(event) => (
                  planner.setSelectedTripId(event.target.value)
                )}
              >
                <option value="">Select a trip</option>
                {planner.trips.map((trip) => (
                  <option key={trip.id} value={trip.id}>
                    {trip.trip_name || `Trip ${trip.id}`}
                  </option>
                ))}
              </select>
            </label>
            {planner.selectedTrip && (
              <div className="planner-trip-summary">
                <span>
                  {selectedDestination?.name || "Destination not set"}
                </span>
                <strong>
                  {formatDate(planner.selectedTrip.start_date)} ·
                  {" "}{planner.selectedTrip.number_of_travellers} travellers
                </strong>
              </div>
            )}
          </div>

          <div
            className="planner-tabs"
            role="tablist"
            aria-label="Planner sections"
          >
            {PLANNER_TABS.map((item) => (
              <button
                type="button"
                role="tab"
                aria-selected={planner.tab === item}
                className={planner.tab === item ? "active" : ""}
                key={item}
                onClick={() => planner.setTab(item)}
              >
                {item}
              </button>
            ))}
          </div>

          {planner.error && (
            <p className="planner-message error">{planner.error}</p>
          )}
          {planner.notice && (
            <p className="planner-message success">{planner.notice}</p>
          )}

          {planner.tab === "Trip" && (
            <TripPanel
              destinations={planner.destinations}
              trips={planner.trips}
              selectedTripId={planner.selectedTripId}
              setSelectedTripId={planner.setSelectedTripId}
              selectedTrip={planner.selectedTrip}
              tripForm={planner.tripForm}
              setTripForm={planner.setTripForm}
              createTrip={planner.createTrip}
              deleteTrip={planner.deleteTrip}
              loading={planner.loading}
            />
          )}

          {planner.tab === "Itinerary" && (
            <ItineraryPanel
              selectedTrip={planner.selectedTrip}
              itineraries={planner.itineraries}
              generateItinerary={planner.generateItinerary}
              loading={planner.loading}
            />
          )}

          {planner.tab === "Bookings" && (
            <BookingPanel
              selectedTrip={planner.selectedTrip}
              bookingForm={planner.bookingForm}
              setBookingForm={planner.setBookingForm}
              bookingItems={planner.bookingItems}
              bookings={planner.bookings}
              createBooking={planner.createBooking}
              cancelBooking={planner.cancelBooking}
              loading={planner.loading}
            />
          )}

          {planner.tab === "Expenses" && (
            <ExpensePanel
              selectedTrip={planner.selectedTrip}
              expenseForm={planner.expenseForm}
              setExpenseForm={planner.setExpenseForm}
              expenses={planner.expenses}
              createExpense={planner.createExpense}
              loading={planner.loading}
            />
          )}

          {planner.tab === "Estimate" && (
            <EstimatePanel
              selectedTrip={planner.selectedTrip}
              estimateForm={planner.estimateForm}
              setEstimateForm={planner.setEstimateForm}
              estimateResult={planner.estimateResult}
              options={planner.options}
              calculateEstimate={planner.calculateEstimate}
              loading={planner.loading}
            />
          )}

          {planner.tab === "Dashboard" && (
            <DashboardPanel dashboard={planner.dashboard} />
          )}
        </div>
      </section>
    </main>
  );
}

export default Planner;
