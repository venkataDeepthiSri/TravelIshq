
import { useEffect, useState } from "react";
import API from "../services/api";

function getToday() {
  const date = new Date();
  const offset = date.getTimezoneOffset();

  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .split("T")[0];
}

const initialForm = {
  booking_type: "hotel",
  item_id: "",
  booking_date: getToday(),
  start_date: "",
  end_date: "",
  number_of_people: 1,
  total_amount: "",
};

function Bookings({ tripId }) {
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Fetch bookings for the selected trip
  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        `/bookings/trip/${tripId}`
      );

      setBookings(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load bookings."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tripId) {
      fetchBookings();
    }
  }, [tripId]);

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Reset form
  const resetForm = () => {
    setForm({
      ...initialForm,
      booking_date: getToday(),
    });

    setEditingId(null);
  };

  // Create or update booking
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (
      !form.start_date ||
      !form.end_date ||
      !form.item_id ||
      form.total_amount === ""
    ) {
      setError("Please complete all booking fields.");
      return;
    }

    if (form.end_date < form.start_date) {
      setError("End date cannot be earlier than start date.");
      return;
    }

    if (
      Number(form.number_of_people) < 1 ||
      Number(form.total_amount) < 0
    ) {
      setError("Please enter valid booking details.");
      return;
    }

    const payload = {
      booking_date: form.booking_date,
      start_date: form.start_date,
      end_date: form.end_date,
      number_of_people: Number(form.number_of_people),
      total_amount: Number(form.total_amount),
    };

    try {
      setSaving(true);

      if (editingId) {
        // IMPORTANT: Do not send status in PUT request.
        await API.put(
          `/bookings/${editingId}`,
          payload
        );

        setMessage("Booking updated successfully.");
      } else {
        await API.post("/bookings/", {
          trip_id: Number(tripId),
          booking_type: form.booking_type,
          item_id: Number(form.item_id),
          ...payload,
        });

        setMessage("Booking created successfully.");
      }

      resetForm();
      await fetchBookings();

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to save booking."
      );
    } finally {
      setSaving(false);
    }
  };

  // Load selected booking into edit form
  const handleEdit = (booking) => {
    if (booking.status === "cancelled") {
      setError("Cancelled bookings cannot be edited.");
      return;
    }

    setEditingId(booking.id);

    setForm({
      booking_type: booking.booking_type,
      item_id: booking.item_id,
      booking_date: booking.booking_date,
      start_date: booking.start_date,
      end_date: booking.end_date,
      number_of_people: booking.number_of_people,
      total_amount: booking.total_amount,
    });

    setError("");
    setMessage("");

    document
      .getElementById("booking-form")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  };

  // Cancel booking
  const handleCancel = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      await API.patch(
        `/bookings/${bookingId}/cancel`
      );

      setMessage("Booking cancelled successfully.");

      if (editingId === bookingId) {
        resetForm();
      }

      await fetchBookings();

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to cancel booking."
      );
    }
  };

  if (loading) {
    return <p>Loading bookings...</p>;
  }

  return (
    <section className="bookings-section">

      {/* Heading */}
      <div className="booking-heading">
        <div>
          <h2>Booking Management</h2>
          <p>
            Manage your hotel, transport and attraction bookings.
          </p>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <p className="booking-error">
          {error}
        </p>
      )}

      {message && (
        <p className="booking-success">
          {message}
        </p>
      )}

      {/* Booking Form */}
      <div
        className="booking-form-card"
        id="booking-form"
      >
        <h3>
          {editingId ? "Edit Booking" : "Add New Booking"}
        </h3>

        <form onSubmit={handleSubmit}>

          <div className="booking-form-grid">

            {/* Booking Type */}
            <div>
              <label>Booking Type</label>

              <select
                name="booking_type"
                value={form.booking_type}
                onChange={handleChange}
                disabled={Boolean(editingId)}
              >
                <option value="hotel">Hotel</option>
                <option value="transport">Transport</option>
                <option value="attraction">Attraction</option>
              </select>
            </div>

            {/* Item ID */}
            <div>
              <label>Item ID</label>

              <input
                type="number"
                name="item_id"
                min="1"
                value={form.item_id}
                onChange={handleChange}
                disabled={Boolean(editingId)}
                required
              />
            </div>

            {/* Booking Date */}
            <div>
              <label>Booking Date</label>

              <input
                type="date"
                name="booking_date"
                value={form.booking_date}
                onChange={handleChange}
                required
              />
            </div>

            {/* Start Date */}
            <div>
              <label>Start Date</label>

              <input
                type="date"
                name="start_date"
                value={form.start_date}
                onChange={handleChange}
                required
              />
            </div>

            {/* End Date */}
            <div>
              <label>End Date</label>

              <input
                type="date"
                name="end_date"
                value={form.end_date}
                min={form.start_date || undefined}
                onChange={handleChange}
                required
              />
            </div>

            {/* Number of People */}
            <div>
              <label>Number of People</label>

              <input
                type="number"
                name="number_of_people"
                min="1"
                value={form.number_of_people}
                onChange={handleChange}
                required
              />
            </div>

            {/* Total Amount */}
            <div>
              <label>Total Amount (₹)</label>

              <input
                type="number"
                name="total_amount"
                min="0"
                step="0.01"
                value={form.total_amount}
                onChange={handleChange}
                required
              />
            </div>

          </div>

          {/* Form Buttons */}
          <div className="booking-form-actions">

            <button
              type="submit"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId
                ? "Update Booking"
                : "Create Booking"}
            </button>

            {editingId && (
              <button
                type="button"
                className="booking-secondary-button"
                onClick={resetForm}
              >
                Cancel Editing
              </button>
            )}

          </div>

        </form>
      </div>

      {/* Booking List */}
      <div className="booking-list">

        <h3>
          Your Bookings ({bookings.length})
        </h3>

        {bookings.length === 0 ? (
          <p>
            No bookings found for this trip.
            Add your first booking above.
          </p>
        ) : (

          bookings.map((booking) => (

            <article
              className="booking-card"
              key={booking.id}
            >

              {/* Booking Header */}
              <div className="booking-card-top">

                <div>
                  <h4>
                    {booking.booking_type
                      .charAt(0)
                      .toUpperCase() +
                      booking.booking_type.slice(1)}
                  </h4>

                  <p>
                    Reference:{" "}
                    {booking.booking_reference ||
                      "Not available"}
                  </p>
                </div>

                <span
                  className={`booking-status ${booking.status}`}
                >
                  {booking.status}
                </span>

              </div>

              {/* Booking Details */}
              <div className="booking-card-details">

                <p>
                  <strong>Item ID:</strong>{" "}
                  {booking.item_id}
                </p>

                <p>
                  <strong>Booking Date:</strong>{" "}
                  {booking.booking_date}
                </p>

                <p>
                  <strong>Start Date:</strong>{" "}
                  {booking.start_date}
                </p>

                <p>
                  <strong>End Date:</strong>{" "}
                  {booking.end_date}
                </p>

                <p>
                  <strong>Travellers:</strong>{" "}
                  {booking.number_of_people}
                </p>

                <p>
                  <strong>Total Amount:</strong>{" "}
                  ₹
                  {Number(
                    booking.total_amount
                  ).toLocaleString("en-IN")}
                </p>

              </div>

              {/* Booking Actions */}
              <div className="booking-card-actions">

                {booking.status !== "cancelled" && (
                  <>
                    <button
                      type="button"
                      className="booking-edit-button"
                      onClick={() => handleEdit(booking)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="booking-cancel-button"
                      onClick={() =>
                        handleCancel(booking.id)
                      }
                    >
                      Cancel Booking
                    </button>
                  </>
                )}

              </div>

            </article>

          ))
        )}

      </div>

    </section>
  );
}

export default Bookings;
