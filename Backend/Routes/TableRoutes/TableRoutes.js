// Backend/Routes/TableRoutes/TableRoutes.js
const express = require("express");
const router = express.Router();

const TableController = require("../../Controller/TableController/TableController");

// Routes
router.get("/", TableController.getAllTables);
router.post("/", TableController.createTable);
router.put("/:id", TableController.updateTableStatus);
router.delete("/:id", TableController.deleteTable);

module.exports = router;
