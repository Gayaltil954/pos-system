const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ["Admin", "Cashier"],
    required: true
  },
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true } // (later: hash with bcrypt)
});

module.exports = mongoose.model("User", userSchema);
