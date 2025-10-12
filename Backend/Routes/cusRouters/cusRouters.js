//cusRouter.js
const express = require('express');
const router = express.Router();
//Insert Model
const Customer = require('../../Model/cusModel/cusModel.js'); 
//Insert customer controller
const cusController = require("../../Controller/cusControllers/cusControllers.js");
const PromController = require("../../Controller/cusControllers/promotionController.js");

router.get("/allWithTransactions", cusController.getAllCustomersWithTransactions);
router.get("/", cusController.getAllCustomers);
router.post("/addCustomer", cusController.insertCustomer);
router.get("/:cid", cusController.getCustomerById);
router.put("/:cid", cusController.updateCustomer);
router.delete("/:cid", cusController.deleteCustomer);
router.post("/cusSearch", cusController.getCustomerByPhone);
router.post("/addPoint", cusController.addPoint);
router.post("/billsByCustomer", cusController.getBillsByCustomerId);
router.post("/sendPromotion", cusController.sendPromotionEmail);
router.post("/getPromotionPreview", cusController.getPromotionPreview);
router.post("/sendEmails", PromController.sendPromotionEmails);




console.log("Router initialized for customers");
//export
module.exports = router;