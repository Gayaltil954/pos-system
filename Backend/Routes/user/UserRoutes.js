const express = require("express");
const router = express.Router();
const UserController = require("../../Controller/user/UserController");

// Register route (Admin can create users, or for setup)
router.post("/register", UserController.registerUser);

// Login route
router.post("/login", UserController.loginUser);

module.exports = router;
