const mongoose = require("mongoose");

const passengerSchema = new mongoose.Schema({
  name: String,
  age: Number,
  gender: String,
});

const bookingSchema = new mongoose.Schema({
  userName: String,
  email: String,

  vehicleType: String,
  from: String,
  to: String,
  date: String,

  pnr: String,
  seats: [Number],
  passengers: [passengerSchema],

  price: Number,
  paymentMode: String,

  status: {
    type: String,
    default: "Confirmed",
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Booking", bookingSchema);
