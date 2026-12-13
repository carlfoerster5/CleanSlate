import express from "express";
import errorHandler from "./middleware/errorHandler.js"
import getAvailableSlots from "./services/availability.js";
import createAppointment from "./services/appointments.js";

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.json({ message: "CleanSlate API is running" });
});

app.get("/api/availability", (req, res, next) => {
    const date = req.query.date;

    try {
        const slots = getAvailableSlots(date);

        res.json({
            date,
            timeZone: "America/Chicago",
            slots
        });
    } catch (error) {
        if (error.status === 400) {
            return res.status(400).json({
                message: error.message
            });
        }

        next(error);
    }
});

app.post("/api/appointments", (req, res, next) => {
  try {
    const appointment = createAppointment(req.body);

    res.status(201).json({
      message: "Appointment booked successfully.",
      appointment
    });
  } catch (error) {
    if (error.status === 400 || error.status === 409) {
      return res.status(error.status).json({
        message: error.message
      });
    }

    next(error);
  }
});

app.use(errorHandler);

export default app;