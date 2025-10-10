const mongoose = require("mongoose");

const AttendanceSchema = new mongoose.Schema({
  employeeId: { type: String, required: true }, // e.g., "EM3180"
  date: { type: Date, required: true },
  status: { type: String, enum: ["Present", "Absent"], default: "Present" }
});

module.exports = mongoose.model("Attendance", AttendanceSchema);
