const express = require("express");
const Booking = require("../models/booking");

const router = express.Router();

/* -----------------------
   CREATE A BOOKING
------------------------ */
router.post("/", async (req, res) => {
  try {
    const booking = new Booking(req.body);
    await booking.save();

    res.status(201).json({
      message: "Booking saved successfully",
      booking,
    });
  } catch (err) {
    res.status(500).json({
      message: "Failed to save booking",
      error: err.message,
    });
  }
});

/* -----------------------
   GET BOOKINGS BY USER
------------------------ */
router.get("/:email", async (req, res) => {
  try {
    const bookings = await Booking.find({
      email: req.params.email,
    }).sort({ createdAt: -1 });

    res.json(bookings);
  } catch (err) {
    res.status(500).json({
      message: "Failed to fetch bookings",
      error: err.message,
    });
  }
});

// CANCEL booking by PNR (update status)
router.put("/pnr/:pnr/cancel", async (req, res) => {
  try {
    const { pnr } = req.params;

    const booking = await Booking.findOneAndUpdate(
      { pnr },
      { status: "Cancelled" },
      { new: true },
    );

    if (!booking) {
      return res.json({
        success: false,
        message: "Booking not found",
      });
    }

    // ✅ ALWAYS send success:true
    res.json({
      success: true,
      message: "Booking cancelled successfully",
      booking,
    });
  } catch (err) {
    res.json({
      success: false,
      message: "Server error",
    });
  }
});

module.exports = router;
