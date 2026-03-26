// models/Bus.js
const mongoose = require("mongoose");

const busSchema = new mongoose.Schema({
  operator: String,
  from: String,
  to: String,
  type: String, // AC / Non-AC / Sleeper
  departure: String,
  arrival: String,
  fare: Number,
});

module.exports = mongoose.model("Bus", busSchema);
