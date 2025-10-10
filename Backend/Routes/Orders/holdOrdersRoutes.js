const express = require("express");
const {
  createHoldOrder,
  getAllHoldOrders,
  updateHoldOrder,
  deleteHoldOrder,
} = require("../../Controller/Orders/holdOrdersController");

const router = express.Router();

// POST - Create new held order
router.post("/", createHoldOrder);

// GET - Fetch all held orders
router.get("/", getAllHoldOrders);

// PUT - Update specific held order
router.put("/:id", updateHoldOrder);

// DELETE - Remove held order
router.delete("/:id", deleteHoldOrder);

module.exports = router; // ✅ CommonJS export
