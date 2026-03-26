const mongoose = require("mongoose");

const City = require("../models/City");
const Train = require("../models/Train");
const Bus = require("../models/Bus");
const Flight = require("../models/Flight");

mongoose
  .connect("mongodb://127.0.0.1:27017/travelsathi")
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error(err));

/* ------------------ CITIES ------------------ */
const cities = [
  { name: "Bengaluru", code: "BLR" },
  { name: "Mumbai", code: "BOM" },
  { name: "Delhi", code: "DEL" },
  { name: "Chennai", code: "MAA" },
  { name: "Hyderabad", code: "HYD" },
  { name: "Kolkata", code: "CCU" },
  { name: "Pune", code: "PNQ" },
  { name: "Ahmedabad", code: "AMD" },
  { name: "Jaipur", code: "JAI" },
  { name: "Kochi", code: "COK" },
  { name: "Shivamogga", code: "SMG" },
  { name: "Belagavi", code: "BGM" },
  { name: "Mysuru", code: "MYQ" },
  { name: "Mangaluru", code: "MAQ" },
  { name: "Hubballi", code: "UBL" },
];

/* ------------------ OPERATORS ------------------ */
const busOperators = ["VRL", "KSRTC", "SRS", "Orange", "KPN"];
const airlines = ["IndiGo", "Air India", "Vistara", "Akasa Air"];
const trainNames = [
  "Vande Bharat Express",
  "Rajdhani Express",
  "Shatabdi Express",
  "Duronto Express",
  "Jan Shatabdi",
  "Intercity Express",
  "Garib Rath",
];

function randomTime(start, end) {
  const hour = Math.floor(Math.random() * (end - start)) + start;
  const min = Math.random() > 0.5 ? "00" : "30";
  return `${hour}:${min}`;
}

async function seed() {
  await City.deleteMany({});
  await Train.deleteMany({});
  await Bus.deleteMany({});
  await Flight.deleteMany({});

  await City.insertMany(cities);

  for (let i = 0; i < cities.length; i++) {
    for (let j = 0; j < cities.length; j++) {
      if (i === j) continue;

      const from = cities[i].name;
      const to = cities[j].name;

      for (let k = 1; k <= 12; k++) {
        /* -------- TRAIN -------- */
        await Train.create({
          trainNo: `12${i}${j}${k}`,
          trainName: trainNames[k % trainNames.length],
          from,
          to,
          departure: randomTime(5, 12),
          arrival: randomTime(13, 23),
          class: ["SL", "3A", "2A", "1A", "CC"][k % 5],
          fare: 600 + k * 120,
          availability: "AVAILABLE",
        });

        /* -------- BUS -------- */
        await Bus.create({
          operator: busOperators[k % busOperators.length],
          from,
          to,
          type: k % 2 === 0 ? "AC Sleeper" : "Non-AC Seater",
          departure: randomTime(18, 23),
          arrival: randomTime(5, 10),
          fare: 800 + k * 90,
        });

        /* -------- FLIGHT -------- */
        await Flight.create({
          airline: airlines[k % airlines.length],
          flightNo: `${airlines[k % airlines.length]
            .slice(0, 2)
            .toUpperCase()}-${300 + k}`,
          from,
          to,
          departure: randomTime(6, 20),
          arrival: randomTime(7, 23),
          stops: k % 3 === 0 ? "1 Stop" : "Non-stop",

          // ✅ FIXED
          cabin: ["Economy", "Premium Economy", "Business"][k % 3],

          fare: 3500 + k * 450,
        });
      }
    }
  }

  console.log("✅ MongoDB seeded with realistic Indian transport data");
  mongoose.disconnect();
}

seed();
