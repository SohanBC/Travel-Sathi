const mongoose = require("mongoose");
const Flight = require("./Flight");

const citySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
});

module.exports = mongoose.model("City", citySchema);
