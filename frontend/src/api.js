export async function getAvailability(date, signal) {
  const query = new URLSearchParams({ date });
  const response = await fetch(`/api/availability?${query}`, { signal });

  if (!response.ok) {
    throw new Error("Could not load available times.");
  }

  const { slots } = await response.json();
  return slots;
}

export async function createAppointment(booking) {
  const response = await fetch("/api/appointments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(booking),
  });

  const result = await response.json();

  if (!response.ok) {
    const error = new Error(result.message || "Could not book the appointment.");
    error.status = response.status;
    throw error;
  }

  return result;
}