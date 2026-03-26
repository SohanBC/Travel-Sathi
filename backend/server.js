const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const authRoutes = require("./routes/auth");
const cityRoutes = require("./routes/cities");
const bookingRoutes = require("./routes/bookings");
const searchRoutes = require("./routes/search");

const app = express(); // ✅ THIS WAS MISSING

const PORT = 5000;

/* ---------- MIDDLEWARE ---------- */
app.use(cors());
app.use(express.json());

/* ---------- MONGODB CONNECTION ---------- */
mongoose
  .connect("mongodb://127.0.0.1:27017/travelsathi")
  .then(() => console.log("✅ MongoDB connected (server)"))
  .catch((err) => console.error("❌ MongoDB error:", err));

/* ---------- ROUTES ---------- */
app.get("/", (req, res) => {
  res.send("Travel Sathi Backend is running");
});

app.use("/api/search", searchRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/cities", cityRoutes);

/* ---------- START SERVER ---------- */
app.listen(PORT, () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
});
