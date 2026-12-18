import { useState } from "react";

export default function Form() {
  const [date, setDate] = useState("");

  return (
    <form aria-label="Book an appointment">
      <p>
        <label htmlFor="appointment-date">Appointment date</label>{" "}
        <input
          id="appointment-date"
          name="date"
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          required
        />
      </p>

      {date && <p>Selected date: {date}</p>}

      <p>
        <label htmlFor="appointment-time">Appointment time (Central)</label>{" "}
        <select id="appointment-time" name="startsAt" disabled>
          <option>Available times will appear here</option>
        </select>
      </p>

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
