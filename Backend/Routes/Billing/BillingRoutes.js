const express = require("express");
const router = express.Router();
const BillingControllers = require("../../Controller/Billing/BillingControllers");

// Get all bills
router.get("/", BillingControllers.getAllBills);

// Add a new bill
router.post("/", BillingControllers.addBills);

// Get bill by ID
router.get("/:id", BillingControllers.getById);

// update bills
router.put("/:id", BillingControllers.updatebill);

// delete bills
router.delete("/:id", BillingControllers.deletebill);

module.exports = router;
