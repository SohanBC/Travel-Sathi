// models/Flight.js
const mongoose = require("mongoose");

const flightSchema = new mongoose.Schema({
  airline: String,
  flightNo: String,
  from: String,
  to: String,
  departure: String,
  arrival: String,
  stops: String,
  fare: Number,
});

module.exports = mongoose.model("Flight", flightSchema);
