export async function getAvailability(date, signal) {
  const query = new URLSearchParams({ date });
  const response = await fetch(`/api/availability?${query}`, { signal });

  if (!response.ok) {
    throw new Error("Could not load available times.");
  }

  const { slots } = await response.json();
  return slots;
}