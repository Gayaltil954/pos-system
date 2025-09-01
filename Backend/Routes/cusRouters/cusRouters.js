const express = require('express');
const router = express.Router();
//Insert Model
const Customer = require('../../Model/cusModel/cusModel.js'); 
//Insert customer controller
const cusController = require("../../Controller/cusControllers/cusControllers.js");
router.get("/", cusController.getAllCustomers);
router.post("/", cusController.insertCustomer);
router.get("/:cid", cusController.getCustomerById);
router.put("/:cid", cusController.updateCustomer);
router.delete("/:cid", cusController.deleteCustomer);

console.log("Router initialized for customers");
//export
module.exports = router;


