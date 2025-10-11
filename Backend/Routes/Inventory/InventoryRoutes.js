const express =require("express");
const router = express.Router();

const InventoryController = require('../../Controller/Inventory/InventoryController');

//Inventory routes
router.get('/', InventoryController.getAllInventoryItems);
router.get('/:id', InventoryController.getInventoryItemById);
router.post('/', InventoryController.addInventoryItem);
router.put('/:id', InventoryController.updateInventoryItem);
router.delete('/:id', InventoryController.deleteInventoryItem);
// Trigger email notifications to suppliers when item is low on stock
router.post('/:id/notify-low', InventoryController.notifyLowStockToSuppliers);

module.exports = router;