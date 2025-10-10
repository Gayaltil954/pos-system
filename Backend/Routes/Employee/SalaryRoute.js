const express = require("express");
const router = express.Router();
const salaryCtrl = require("../../Controller/Employee/SalaryController");

router.post("/", salaryCtrl.createSalary);
router.get("/", salaryCtrl.getAllSalaries);

module.exports = router;
