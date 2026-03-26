const express = require("express");
const router = express.Router();

const Train = require("../models/Train");
const Bus = require("../models/Bus");
const Flight = require("../models/Flight");

router.get("/", async (req, res) => {
  const { from, to, type } = req.query;

  const query = {
    from: { $regex: `^${from}$`, $options: "i" },
    to: { $regex: `^${to}$`, $options: "i" },
  };

  let results = [];

  if (type === "bus") {
    const buses = await Bus.find(query);
    results = buses.map((b) => ({
      title: b.operator,
      departure: b.departure,
      arrival: b.arrival,
      fare: b.fare,
      type: b.type,
    }));
  }

  if (type === "train") {
    const trains = await Train.find(query);
    results = trains.map((t) => ({
      title: `${t.trainName} (${t.trainNo})`,
      departure: t.departure,
      arrival: t.arrival,
      fare: t.fare,
      type: "Train",
    }));
  }

  if (type === "flight") {
    const flights = await Flight.find(query);
    results = flights.map((f) => ({
      title: `${f.airline} ${f.flightNo}`,
      departure: f.departure,
      arrival: f.arrival,
      fare: f.fare,
      type: f.stops,
    }));
  }

  res.json(results);
});

module.exports = router;
