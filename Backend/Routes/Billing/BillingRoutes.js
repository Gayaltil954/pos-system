const express = require("express");
const router = express.Router();
const BillingControllers = require("../../Controller/Billing/BillingControllers");

// Get all bills
router.get("/", BillingControllers.getAllBills);

// Add a new bill
router.post("/", BillingControllers.addBills);

// Get bill by ID
router.get("/:id", BillingControllers.getById);

module.exports = router;
