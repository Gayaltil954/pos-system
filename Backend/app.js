const express = require("express");
const mongoose = require("mongoose");
const billingRoutes = require("./Routes/Billing/BillingRoutes"); // Renamed for clarity
const inventoryRoutes = require("./Routes/inventory/InventoryRoutes");

const app = express();

// Register JSON middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Mount your routes
app.use("/billing", billingRoutes);
app.use("/inventory", inventoryRoutes);

mongoose.connect("mongodb+srv://admin:8j8uD6yk.%40fapAk@cluster0.x5kd7zu.mongodb.net/pos_system?retryWrites=true&w=majority")
    .then(() => {
        console.log("Connected to MongoDB");
        app.listen(5000, () => console.log("Server running on port 5000"));
    })
    .catch((err) => console.log(err));
