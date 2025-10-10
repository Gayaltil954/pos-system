const Salary = require("../../Model/Employee/SalaryModel");

// Create Salary
exports.createSalary = async (req, res) => {
  try {
    const { employeeId, basicSalary, allowance, deductions, month } = req.body;

    if (!employeeId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: "Invalid Employee ID" });
    }

    const salary = new Salary({ employeeId, basicSalary, allowance, deductions, month });
    await salary.save();
    res.status(201).json(salary);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get All Salaries (populate employee name)
exports.getAllSalaries = async (req, res) => {
  try {
    const salaries = await Salary.find().populate("employeeId", "firstName lastName");
    res.json(salaries);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
