// Backend/app.js
const express = require("express");
const mongoose = require("mongoose");
const router = require("./Routes/Billing/BillingRoutes");
const routerEmployee = require("./Routes/Employee/EmployeeRoutes");

const app = express();

// ✅ First register JSON middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ Then mount your routes
app.use("/billing", router);
app.use("/employee", routerEmployee);

mongoose.connect("mongodb+srv://admin:8j8uD6yk.%40fapAk@cluster0.x5kd7zu.mongodb.net/pos_system?retryWrites=true&w=majority")
    .then(() => {
        console.log("Connected to MongoDB");
        app.listen(5000, () => console.log("Server running on port 5000"));
    })
    .catch((err) => console.log(err));


    
