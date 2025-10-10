const mongoose = require("mongoose");

const SalarySchema = new mongoose.Schema({
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Employee",
    required: true
  },
  basicSalary: { type: Number, required: true },
  allowance: { type: Number, default: 0 },
  deductions: { type: Number, default: 0 },
  netSalary: { type: Number },
  month: { type: String, required: true } // e.g. "2025-09"
}, { timestamps: true });

// Calculate netSalary automatically before saving
SalarySchema.pre("save", function (next) {
  this.netSalary = (this.basicSalary + this.allowance) - this.deductions;
  next();
});

module.exports = mongoose.model("Salary", SalarySchema);
