
// app.js (Main Entry Point)
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config(); // ✅ CommonJS style

// IMPORT STRIPE
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const app = express();

// ✅ Import all route modules
const billingRoutes = require("./Routes/Billing/BillingRoutes");
const customerRoutes = require("./Routes/cusRouters/cusRouters");
const inventoryRoutes = require("./Routes/Inventory/InventoryRoutes"); // normalized "Inventory"
const employeeRoutes = require("./Routes/Employee/EmployeeRoutes");
const supplierRoutes = require("./Routes/SupplierRoute/SupplierRoutes");
const userRoutes = require("./Routes/user/UserRoutes"); // ⬅️ User login/register
const holdOrdersRoutes = require("./Routes/Orders/holdOrdersRoutes");
const tableRoutes = require("./Routes/TableRoutes/TableRoutes");// ⬅️ Table routes
const stripeRoutes = require("./Routes/Stripe/StripeRoutes"); // ⬅️ Stripe routes



// ✅ Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// ✅ Serve uploaded images
app.use("/uploads", express.static("uploads"));

// ✅ Mount routes
app.use("/billing", billingRoutes);
app.use("/customers", customerRoutes);
app.use("/inventory", inventoryRoutes);
app.use("/employee", employeeRoutes);
app.use("/suppliers", supplierRoutes);
app.use("/users", userRoutes);
app.use("/hold-orders", holdOrdersRoutes);
app.use("/tables", tableRoutes); // ✅ NEW
app.use("/checkout",stripeRoutes);




// ✅ MongoDB connection (single, clean)
mongoose
  .connect(
    "mongodb+srv://admin:8j8uD6yk.%40fapAk@cluster0.x5kd7zu.mongodb.net/pos_system?retryWrites=true&w=majority"
  )
  .then(() => {
    console.log("✅ Connected to MongoDB");
    app.listen(5000, () =>
      console.log("🚀 Server running on port 5000")
    );
  })
  .catch((err) => console.error("❌ MongoDB connection error:", err));
