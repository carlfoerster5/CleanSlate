import db from "../config/db.js";
import getAvailableSlots from "./availability.js";

const insertAppointment = db.prepare(`
  INSERT INTO appointments (
    starts_at,
    ends_at,
    address,
    job_description,
    email,
    phone
  )
  VALUES (?, ?, ?, ?, ?, ?)
`);

function createError(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function readText(value, fieldName) {
  if (value === undefined || value === null) {
    return "";
  }

  if (typeof value !== "string") {
    throw createError(`${fieldName} must be text.`, 400);
  }

  return value.trim();
}

export default function createAppointment(input) {
  if (
    !input ||
    typeof input !== "object" ||
    Array.isArray(input)
  ) {
    throw createError("Please provide a booking object.", 400);
  }

  const { date, startsAt } = input;

  const address = readText(input.address, "Address");
  const jobDescription = readText(
    input.jobDescription,
    "Job description"
  );
  const email = readText(input.email, "Email");
  const phone = readText(input.phone, "Phone");

  if (!Number.isSafeInteger(startsAt)) {
    throw createError(
      "Please provide a start time in milliseconds.",
      400
    );
  }

  if (!address) {
    throw createError("Address is required.", 400);
  }

  if (!jobDescription) {
    throw createError("Job description is required.", 400);
  }

  if (!email && !phone) {
    throw createError(
      "Please provide an email address or phone number.",
      400
    );
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw createError("Please provide a valid email address.", 400);
  }

  if (phone) {
    const digits = phone.replace(/\D/g, "");

    if (
      !/^\+?[\d\s().-]+$/.test(phone) ||
      digits.length < 7 ||
      digits.length > 15
    ) {
      throw createError("Please provide a valid phone number.", 400);
    }
  }

   db.exec("BEGIN IMMEDIATE");

  try {
    const slots = getAvailableSlots(date);

    const selectedSlot = slots.find(
      (slot) => slot.startsAt === startsAt
    );

    if (!selectedSlot) {
      throw createError(
        "That appointment time is unavailable. Please choose another.",
        409
      );
    }

    const result = insertAppointment.run(
      selectedSlot.startsAt,
      selectedSlot.endsAt,
      address,
      jobDescription,
      email || null,
      phone || null
    );

    db.exec("COMMIT");

    return {
      id: Number(result.lastInsertRowid),
      date,
      timeZone: "America/Chicago",
      startsAt: selectedSlot.startsAt,
      endsAt: selectedSlot.endsAt,
      address,
      jobDescription,
      email: email || null,
      phone: phone || null
    };
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}