import { useEffect, useState } from "react";
import { createAppointment, getAvailability } from "../api";

export default function Form() {
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [availabilityVersion, setAvailabilityVersion] = useState(0);

  useEffect(() => {
    if (!date) return;

    const controller = new AbortController();

    async function loadSlots() {
      try {
        const availableSlots = await getAvailability(date, controller.signal);
        if (!controller.signal.aborted) {
          setSlots(availableSlots);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(error.message);
        }
      }
    }

    loadSlots();
    return () => controller.abort();
  }, [date, availabilityVersion]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    const startsAt = fields.get("startsAt");
    const email = fields.get("email").trim();
    const phone = fields.get("phone").trim();

    setBookingError("");
    setConfirmation("");

    if (!startsAt) {
      setBookingError("Please choose an appointment time.");
      return;
    }

    if (!email && !phone) {
      setBookingError("Please provide an email address or phone number.");
      return;
    }

    setIsSubmitting(true);

    try {
      const { message } = await createAppointment({
        date,
        startsAt: Number(startsAt),
        address: fields.get("address").trim(),
        jobDescription: fields.get("jobDescription").trim(),
        email,
        phone,
      });

      form.reset();
      setDate("");
      setSlots(null);
      setError("");
      setConfirmation(message);
    } catch (error) {
      setBookingError(error.message);

      if (error.status === 409) {
        setSlots(null);
        setError("");
        setAvailabilityVersion((version) => version + 1);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form aria-label="Book an appointment" onSubmit={handleSubmit}>
      <p>
        <label htmlFor="appointment-date">Appointment date</label>{" "}
        <input
          id="appointment-date"
          name="date"
          type="date"
          value={date}
          onChange={(event) => {
            setDate(event.target.value);
            setSlots(null);
            setError("");
            setBookingError("");
          }}
          disabled={isSubmitting}
          required
        />
      </p>

      {date && <p>Selected date: {date}</p>}

      <p>
        <label htmlFor="appointment-time">Appointment time (Central)</label>{" "}
        <select
          key={`${date}-${availabilityVersion}`}
          id="appointment-time"
          name="startsAt"
          defaultValue=""
          disabled={!slots?.length || isSubmitting}
          required
        >
          <option value="" disabled>
            {date ? "Choose a time" : "Choose a date first"}
          </option>
          {slots?.map((slot) => (
            <option key={slot.startsAt} value={slot.startsAt}>
              {slot.label}
            </option>
          ))}
        </select>
      </p>

      <div role="status">
        {error && <p>{error}</p>}
        {date && slots === null && !error && <p>Loading available times…</p>}
        {slots?.length === 0 && <p>No available times for this date.</p>}
      </div>

      <p>
        <label htmlFor="address">Service address</label>{" "}
        <input id="address" name="address" type="text" required />
      </p>

      <p>
        <label htmlFor="job-description">Job description</label>{" "}
        <textarea id="job-description" name="jobDescription" required />
      </p>

      <p>Provide at least one contact method.</p>

      <p>
        <label htmlFor="email">Email</label>{" "}
        <input id="email" name="email" type="email" />
      </p>

      <p>
        <label htmlFor="phone">Phone</label>{" "}
        <input id="phone" name="phone" type="tel" />
      </p>

      <button type="submit" disabled={isSubmitting || !slots?.length}>
        {isSubmitting ? "Booking…" : "Book appointment"}
      </button>

      <div role="status">
        {bookingError && <p>{bookingError}</p>}
        {confirmation && <p>{confirmation}</p>}
      </div>
    </form>
  );
}
