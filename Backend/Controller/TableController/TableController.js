// Backend/Controllers/TableController/TableController.js
const Table = require("../../Model/TableModel/Table");

// Get all tables
const getAllTables = async (req, res) => {
  try {
    const tables = await Table.find().sort({ tableNumber: 1 });
    res.status(200).json(tables);
  } catch (error) {
    res.status(500).json({ message: "Error fetching tables", error });
  }
};

// Create a new table
const createTable = async (req, res) => {
  try {
    const { tableNumber, capacity } = req.body;

    const existing = await Table.findOne({ tableNumber });
    if (existing)
      return res.status(400).json({ message: "Table number already exists" });

    const table = new Table({ tableNumber, capacity });
    await table.save();
    res.status(201).json(table);
  } catch (error) {
    res.status(500).json({ message: "Error creating table", error });
  }
};

// Update table status
const updateTableStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, currentOrderId } = req.body;

    const updated = await Table.findByIdAndUpdate(
      id,
      { status, currentOrderId },
      { new: true }
    );

    if (!updated)
      return res.status(404).json({ message: "Table not found" });

    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating table status", error });
  }
};

// Delete table
const deleteTable = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Table.findByIdAndDelete(id);
    if (!deleted)
      return res.status(404).json({ message: "Table not found" });

    res.status(200).json({ message: "Table deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting table", error });
  }
};

module.exports = {
  getAllTables,
  createTable,
  updateTableStatus,
  deleteTable,
};
