import { useEffect, useState } from "react";
import { getAvailability } from "../api";

export default function Form() {
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState(null);
  const [error, setError] = useState("");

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
  }, [date]);

  return (
    <form aria-label="Book an appointment">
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
          }}
          required
        />
      </p>

      {date && <p>Selected date: {date}</p>}

      <p>
        <label htmlFor="appointment-time">Appointment time (Central)</label>{" "}
        <select
          key={date}
          id="appointment-time"
          name="startsAt"
          defaultValue=""
          disabled={!slots?.length}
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

      <button type="submit" disabled>
        Book appointment
      </button>
    </form>
  );
}
