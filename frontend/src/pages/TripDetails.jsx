
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import API from "../services/api";
import Bookings from "../components/Bookings";

function TripDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Add expense state
  const [expenseForm, setExpenseForm] = useState({
    category: "Food",
    description: "",
    amount: "",
    expense_date: new Date().toISOString().split("T")[0],
  });

  const [expenseLoading, setExpenseLoading] = useState(false);
  const [expenseMessage, setExpenseMessage] = useState("");
  const [expenseError, setExpenseError] = useState("");

  // Edit expense state
  const [editingExpenseId, setEditingExpenseId] = useState(null);

  const [editExpenseForm, setEditExpenseForm] = useState({
    category: "",
    description: "",
    amount: "",
    expense_date: "",
  });

  const [expenseActionError, setExpenseActionError] = useState("");
  const [expenseActionLoading, setExpenseActionLoading] = useState(false);

  // Fetch trip details
  const fetchTripDetails = async () => {
    try {
      const response = await API.get(`/dashboard/trips/${id}`);
      setData(response.data);
      console.log("Trip Details:", response.data);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("access_token");
        navigate("/login");
      } else {
        setError(
          err.response?.data?.detail || "Unable to load trip details."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTripDetails();
  }, [id]);

  // Formatting helpers
  const money = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const formatDate = (date) =>
    date
      ? new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "Not specified";

  const formatTime = (time) =>
    time
      ? new Date(`2000-01-01T${time}`).toLocaleTimeString("en-IN", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        })
      : "Time not scheduled";

  // Add expense
  const handleExpenseSubmit = async (e) => {
    e.preventDefault();

    setExpenseLoading(true);
    setExpenseMessage("");
    setExpenseError("");

    try {
      const payload = {
        trip_id: Number(id),
        category: expenseForm.category,
        description: expenseForm.description,
        amount: Number(expenseForm.amount),
        expense_date: expenseForm.expense_date,
      };

      await API.post("/expenses/", payload);

      await fetchTripDetails();

      setExpenseForm({
        category: "Food",
        description: "",
        amount: "",
        expense_date: new Date().toISOString().split("T")[0],
      });

      setExpenseMessage("Expense added successfully!");
    } catch (err) {
      setExpenseError(
        err.response?.data?.detail || "Unable to add expense."
      );
    } finally {
      setExpenseLoading(false);
    }
  };

  // Start editing
  const startEditingExpense = (expense) => {
    setEditingExpenseId(expense.id);
    setExpenseActionError("");

    setEditExpenseForm({
      category: expense.category || "Other",
      description: expense.description || "",
      amount: expense.amount,
      expense_date: expense.expense_date,
    });
  };

  // Update expense
  const handleUpdateExpense = async (e) => {
    e.preventDefault();

    setExpenseActionLoading(true);
    setExpenseActionError("");

    try {
      await API.put(`/expenses/${editingExpenseId}`, {
        category: editExpenseForm.category,
        description: editExpenseForm.description,
        amount: Number(editExpenseForm.amount),
        expense_date: editExpenseForm.expense_date,
      });

      await fetchTripDetails();
      setEditingExpenseId(null);
      setExpenseMessage("Expense updated successfully!");
    } catch (err) {
      setExpenseActionError(
        err.response?.data?.detail || "Unable to update expense."
      );
    } finally {
      setExpenseActionLoading(false);
    }
  };

  // Delete expense
  const handleDeleteExpense = async (expenseId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this expense?"
    );

    if (!confirmed) return;

    setExpenseActionLoading(true);
    setExpenseActionError("");

    try {
      await API.delete(`/expenses/${expenseId}`);

      await fetchTripDetails();
      setExpenseMessage("Expense deleted successfully!");
    } catch (err) {
      setExpenseActionError(
        err.response?.data?.detail || "Unable to delete expense."
      );
    } finally {
      setExpenseActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="details-message">
        Loading trip details...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="details-message">
        <p className="form-error">{error || "Trip not found."}</p>
        <Link to="/my-trips">Back to My Trips</Link>
      </div>
    );
  }

  const {
    trip,
    itinerary = [],
    bookings = [],
    expenses = [],
    budget_summary: budget,
  } = data;

  // Group itinerary by day
  const groupedItinerary = itinerary.reduce((groups, activity) => {
    const day = activity.day_number;

    if (!groups[day]) {
      groups[day] = [];
    }

    groups[day].push(activity);
    return groups;
  }, {});

  return (
    <div className="trip-details-page">

      <Link to="/my-trips" className="back-link">
        ← Back to My Trips
      </Link>

      {/* TRIP OVERVIEW */}
      <section className="trip-overview">
        <span className="details-label">YOUR JOURNEY</span>

        <h1>{trip.trip_name}</h1>

        <h3>📍 {trip.destination}</h3>

        <div className="overview-grid">
          <div>
            <span>Start Date</span>
            <strong>{formatDate(trip.start_date)}</strong>
          </div>

          <div>
            <span>End Date</span>
            <strong>{formatDate(trip.end_date)}</strong>
          </div>

          <div>
            <span>Travellers</span>
            <strong>{trip.number_of_travellers}</strong>
          </div>

          <div>
            <span>Total Budget</span>
            <strong>{money(trip.total_budget)}</strong>
          </div>
        </div>

        <p className="details-interests">
          <strong>Interests:</strong>{" "}
          {trip.interests || "Not specified"}
        </p>
      </section>

      {/* ITINERARY */}
      <section className="details-section">
        <div className="section-heading">
          <h2>Travel Itinerary</h2>
          <span>{itinerary.length} activities</span>
        </div>

        {Object.keys(groupedItinerary).length === 0 ? (
          <p className="details-empty">
            No itinerary activities added yet.
          </p>
        ) : (
          Object.entries(groupedItinerary)
            .sort(([a], [b]) => Number(a) - Number(b))
            .map(([day, activities]) => (
              <div className="itinerary-day" key={day}>
                <h3>Day {day}</h3>

                <div className="activity-list">
                  {activities
                    .sort(
                      (a, b) =>
                        (a.sequence_number || 0) -
                        (b.sequence_number || 0)
                    )
                    .map((activity) => (
                      <div className="activity-card" key={activity.id}>
                        <div className="activity-time">
                          {formatTime(activity.scheduled_time)}
                        </div>

                        <div className="activity-content">
                          <h4>{activity.activity_name}</h4>

                          <span className="activity-type">
                            {activity.activity_type}
                          </span>

                          {activity.description && (
                            <p>{activity.description}</p>
                          )}

                          {activity.address && (
                            <p className="activity-address">
                              📍 {activity.address}
                            </p>
                          )}

                          <strong>
                            Estimated cost:{" "}
                            {money(activity.estimated_cost)}
                          </strong>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ))
        )}
      </section>

      {/* BOOKINGS */}
      <section className="details-section">
        <div className="section-heading">
          <h2>Bookings</h2>
          <span>{bookings.length} records</span>
          <Bookings tripId={id} />
        </div>

        {bookings.length === 0 ? (
          <p className="details-empty">
            No bookings available.
          </p>
        ) : (
          <div className="details-grid">
            {bookings.map((booking) => (
              <div className="detail-card" key={booking.id}>
                <h3>{booking.booking_type} Booking</h3>

                <p>
                  <strong>Reference:</strong>{" "}
                  {booking.booking_reference || "Not available"}
                </p>

                <p>
                  <strong>Booking Date:</strong>{" "}
                  {formatDate(booking.booking_date)}
                </p>

                <p>
                  <strong>Travel Period:</strong>{" "}
                  {formatDate(booking.start_date)} –{" "}
                  {formatDate(booking.end_date)}
                </p>

                <p>
                  <strong>People:</strong>{" "}
                  {booking.number_of_people}
                </p>

                <p>
                  <strong>Amount:</strong>{" "}
                  {money(booking.total_amount)}
                </p>

                <span
                  className={`booking-status ${String(
                    booking.status || ""
                  ).toLowerCase()}`}
                >
                  {booking.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* EXPENSES */}
      <section className="details-section">
        <div className="section-heading">
          <h2>Trip Expenses</h2>
          <span>{expenses.length} records</span>
        </div>

        {expenseActionError && (
          <p className="form-error">{expenseActionError}</p>
        )}

        {expenseMessage && (
          <p className="expense-success">{expenseMessage}</p>
        )}

        {/* EXPENSE LIST */}
        {expenses.length === 0 ? (
          <p className="details-empty">
            No expenses recorded yet.
          </p>
        ) : (
          <div className="details-grid">
            {expenses.map((expense) => (
              <div className="detail-card" key={expense.id}>

                {editingExpenseId === expense.id ? (
                  <form onSubmit={handleUpdateExpense}>
                    <h3>Edit Expense</h3>

                    <div className="form-group">
                      <label>Category</label>

                      <select
                        value={editExpenseForm.category}
                        onChange={(e) =>
                          setEditExpenseForm({
                            ...editExpenseForm,
                            category: e.target.value,
                          })
                        }
                      >
                        {[
                          "Food",
                          "Accommodation",
                          "Transport",
                          "Shopping",
                          "Sightseeing",
                          "Other",
                        ].map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Description</label>

                      <input
                        value={editExpenseForm.description}
                        onChange={(e) =>
                          setEditExpenseForm({
                            ...editExpenseForm,
                            description: e.target.value,
                          })
                        }
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Amount (₹)</label>

                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={editExpenseForm.amount}
                        onChange={(e) =>
                          setEditExpenseForm({
                            ...editExpenseForm,
                            amount: e.target.value,
                          })
                        }
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Expense Date</label>

                      <input
                        type="date"
                        value={editExpenseForm.expense_date}
                        onChange={(e) =>
                          setEditExpenseForm({
                            ...editExpenseForm,
                            expense_date: e.target.value,
                          })
                        }
                        required
                      />
                    </div>

                    <div className="expense-actions">
                      <button
                        type="submit"
                        className="expense-edit-button"
                        disabled={expenseActionLoading}
                      >
                        {expenseActionLoading
                          ? "Saving..."
                          : "Save Changes"}
                      </button>

                      <button
                        type="button"
                        className="expense-cancel-button"
                        onClick={() => setEditingExpenseId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <h3>{expense.category}</h3>

                    <p>{expense.description}</p>

                    <p>
                      <strong>Amount:</strong>{" "}
                      {money(expense.amount)}
                    </p>

                    <p>
                      <strong>Date:</strong>{" "}
                      {formatDate(expense.expense_date)}
                    </p>

                    <div className="expense-actions">
                      <button
                        className="expense-edit-button"
                        onClick={() =>
                          startEditingExpense(expense)
                        }
                      >
                        Edit
                      </button>

                      <button
                        className="expense-delete-button"
                        onClick={() =>
                          handleDeleteExpense(expense.id)
                        }
                        disabled={expenseActionLoading}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ADD EXPENSE FORM */}
        <div className="add-expense-card">
          <h3>+ Add New Expense</h3>

          <form onSubmit={handleExpenseSubmit}>
            <div className="expense-form-grid">

              <div className="form-group">
                <label>Category</label>

                <select
                  value={expenseForm.category}
                  onChange={(e) =>
                    setExpenseForm({
                      ...expenseForm,
                      category: e.target.value,
                    })
                  }
                >
                  <option value="Food">Food</option>
                  <option value="Accommodation">
                    Accommodation
                  </option>
                  <option value="Transport">Transport</option>
                  <option value="Shopping">Shopping</option>
                  <option value="Sightseeing">Sightseeing</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label>Amount (₹)</label>

                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={expenseForm.amount}
                  onChange={(e) =>
                    setExpenseForm({
                      ...expenseForm,
                      amount: e.target.value,
                    })
                  }
                  placeholder="Enter amount"
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>

                <input
                  type="text"
                  value={expenseForm.description}
                  onChange={(e) =>
                    setExpenseForm({
                      ...expenseForm,
                      description: e.target.value,
                    })
                  }
                  placeholder="Example: Lunch at restaurant"
                  required
                />
              </div>

              <div className="form-group">
                <label>Expense Date</label>

                <input
                  type="date"
                  value={expenseForm.expense_date}
                  onChange={(e) =>
                    setExpenseForm({
                      ...expenseForm,
                      expense_date: e.target.value,
                    })
                  }
                  required
                />
              </div>
            </div>

            {expenseError && (
              <p className="form-error">{expenseError}</p>
            )}

            <button
              type="submit"
              className="create-trip-button"
              disabled={expenseLoading}
            >
              {expenseLoading
                ? "Saving..."
                : "Add Expense"}
            </button>
          </form>
        </div>
      </section>

      {/* BUDGET SUMMARY */}
      <section className="details-section budget-section">
        <h2>Budget Summary</h2>

        <div className="budget-summary-grid">
          <div>
            <span>Planned Budget</span>
            <strong>{money(budget.planned_budget)}</strong>
          </div>

          <div>
            <span>Itinerary Cost</span>
            <strong>{money(budget.itinerary_cost)}</strong>
          </div>

          <div>
            <span>Active Booking Cost</span>
            <strong>{money(budget.active_booking_cost)}</strong>
          </div>

          <div>
            <span>Actual Expenses</span>
            <strong>{money(budget.actual_expenses)}</strong>
          </div>

          <div>
            <span>Remaining Budget</span>
            <strong>
              {money(budget.remaining_after_actual_expenses)}
            </strong>
          </div>
        </div>

        <div
          className={`budget-status ${
            budget.within_budget_after_actual_expenses
              ? "budget-good"
              : "budget-warning"
          }`}
        >
          {budget.within_budget_after_actual_expenses
            ? "You are currently within your budget."
            : "Your actual expenses have exceeded your budget."}
        </div>
      </section>
    </div>
  );
}

export default TripDetails;
