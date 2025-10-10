const express = require("express");
const router = express.Router();

// Import Controller
const SupplierController = require("../../Controller/SupplierControllers/SupplierControllers");

// Routes
router.get("/", SupplierController.getAllSuppliers);
router.post("/", SupplierController.addSupplier);
router.get("/:id", SupplierController.getSupplierById);
router.put("/:id", SupplierController.updateSupplier);
router.delete("/:id", SupplierController.deleteSupplier); // ✅ added missing delete route

// Export
module.exports = router;
