const express = require("express");
const router = express.Router();
const City = require("../models/City");

router.get("/", async (req, res) => {
  try {
    const cities = await City.find({}, { _id: 0, name: 1 });
    res.json(cities); // [{ name: "Bengaluru" }, ...]
  } catch (err) {
    res.status(500).json({ message: "Error loading cities" });
  }
});

module.exports = router;
