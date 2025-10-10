// app.js (Main Entry Point)
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const http = require("http");
const server = http.createServer(app);
const { Server } = require("socket.io");
const io = new Server(server, { cors: { origin: "*" } });
app.set("io", io);




// ✅ Import all route modules
const billingRoutes = require("./Routes/Billing/BillingRoutes");
const customerRoutes = require("./Routes/cusRouters/cusRouters");
const inventoryRoutes = require("./Routes/Inventory/InventoryRoutes"); // normalized "Inventory"
const employeeRoutes = require("./Routes/Employee/EmployeeRoutes");
const supplierRoutes = require("./Routes/SupplierRoute/SupplierRoutes");
const userRoutes = require("./Routes/user/UserRoutes"); // ⬅️ User login/register
const salaryRoutes = require("./Routes/Employee/SalaryRoute");
const attendanceRoutes = require("./Routes/Employee/AttendanceRoute");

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
app.use("/salary", salaryRoutes);
app.use("/attendance", attendanceRoutes);

// ✅ MongoDB connection (single, clean)
mongoose
  .connect(
    "mongodb+srv://admin:8j8uD6yk.%40fapAk@cluster0.x5kd7zu.mongodb.net/pos_system?retryWrites=true&w=majority"
  )
  .then(() => {
    console.log("✅ Connected to MongoDB");
    server.listen(5000, () =>
      console.log("🚀 Server running on port 5000")
    );
  })
  .catch((err) => console.error("❌ MongoDB connection error:", err));
