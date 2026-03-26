// models/Train.js
const mongoose = require("mongoose");

const trainSchema = new mongoose.Schema({
  trainNo: String,
  trainName: String,
  from: String,
  to: String,
  departure: String,
  arrival: String,
  classes: [String],
  fare: Number,
  availability: String,
});

module.exports = mongoose.model("Train", trainSchema);
