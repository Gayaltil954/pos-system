const express = require("express");
const router = express.Router();
const stripeController = require("../../Controller/Stripe/StripeControllers");

router.post('/checkout', stripeController.checkout);

module.exports = router;
