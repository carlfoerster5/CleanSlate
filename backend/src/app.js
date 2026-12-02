import express from "express";
import errorHandler from "./middleware/errorHandler.js"
import getAvailableSlots from "./services/availability.js";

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

app.use(errorHandler);

export default app;