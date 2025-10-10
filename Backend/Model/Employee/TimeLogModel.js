const mongoose = require("mongoose");

const TimeLogSchema = new mongoose.Schema({
  employeeId: { type: String, required: true }, // Employee_ID, e.g., EM1234
  fingerprintId: { type: Number },
  checkIn: { type: Date },
  checkOut: { type: Date },
  workMinutes: { type: Number, default: 0 },
  day: { type: String, required: true } // YYYY-MM-DD
}, { timestamps: true });

// Compute workMinutes when setting checkOut
TimeLogSchema.pre("save", function(next) {
  if (this.checkIn && this.checkOut) {
    const diffMs = this.checkOut.getTime() - this.checkIn.getTime();
    this.workMinutes = Math.max(0, Math.round(diffMs / 60000));
  }
  next();
});

module.exports = mongoose.model("TimeLog", TimeLogSchema);


