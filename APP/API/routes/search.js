import { Router } from "express";
import airports from "../data/airports.js";
import flights from "../data/flights.js";

const router = Router();

router.get("/api/airports", (req, res) => {
  const { q } = req.query;

  if (!q || q.trim().length === 0) {
    return res.status(400).json({
      error: "Bad Request",
      message: "Query parameter 'q' is required",
    });
  }

  const query = q.trim().toLowerCase();
  const results = airports.filter(
    (a) =>
      a.name.toLowerCase().includes(query) ||
      a.city.toLowerCase().includes(query) ||
      a.code.toLowerCase().includes(query)
  );

  if (results.length === 0) {
    return res.status(404).json({
      error: "Not Found",
      message: `No airports matching '${q.trim()}'`,
    });
  }

  res.json({ count: results.length, results });
});

router.get("/api/flights/search", (req, res) => {
  const { from, to, date, travellers } = req.query;

  const missing = [];
  if (!from) missing.push("from");
  if (!to) missing.push("to");
  if (!date) missing.push("date");

  if (missing.length > 0) {
    return res.status(400).json({
      error: "Bad Request",
      message: `Missing required parameters: ${missing.join(", ")}`,
    });
  }

  const fromCode = from.toUpperCase();
  const toCode = to.toUpperCase();

  const validCodes = new Set(airports.map((a) => a.code));
  if (!validCodes.has(fromCode) || !validCodes.has(toCode)) {
    return res.status(400).json({
      error: "Bad Request",
      message: "Invalid airport code. Use IATA codes from /api/airports",
    });
  }

  if (fromCode === toCode) {
    return res.status(400).json({
      error: "Bad Request",
      message: "Origin and destination cannot be the same",
    });
  }

  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(date)) {
    return res.status(400).json({
      error: "Bad Request",
      message: "Date must be in YYYY-MM-DD format",
    });
  }

  const numTravellers = parseInt(travellers, 10) || 1;
  if (numTravellers < 1 || numTravellers > 9) {
    return res.status(400).json({
      error: "Bad Request",
      message: "Travellers must be between 1 and 9",
    });
  }

  const results = flights
    .filter((f) => f.from === fromCode && f.to === toCode && f.seatsAvailable >= numTravellers)
    .map((f) => ({
      ...f,
      date,
      totalPrice: f.price * numTravellers,
      travellers: numTravellers,
    }));

  if (results.length === 0) {
    return res.status(404).json({
      error: "Not Found",
      message: `No flights found from ${fromCode} to ${toCode} on ${date}`,
    });
  }

  res.json({
    count: results.length,
    from: fromCode,
    to: toCode,
    date,
    travellers: numTravellers,
    results,
  });
});

export default router;
