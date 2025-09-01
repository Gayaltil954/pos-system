const express =require("express");
const router = express.Router();

const InventoryController = require('../../Controller/inventory/InventoryController');

//Inventory routes
router.get('/', InventoryController.getAllInventoryItems);
router.get('/:id', InventoryController.getInventoryItemById);
router.post('/', InventoryController.addInventoryItem);
router.put('/:id', InventoryController.updateInventoryItem);
router.delete('/:id', InventoryController.deleteInventoryItem);

module.exports = router;
