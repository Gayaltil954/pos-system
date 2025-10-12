// Backend/Routes/Employee/EmployeeRoutes.js
const express = require("express");
const router = express.Router();
const multer = require("multer");
const Employee = require("../../Controller/Employee/EmployeeController");

// Multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + "-" + file.originalname);
  }
});
const upload = multer({ storage });

// Employee routes
router.post("/", upload.single("Add_Image"), Employee.addEmployee);
router.get("/", Employee.getAllEmployees);
router.get("/:id", Employee.getById);
router.put("/:id", Employee.updateEmployee);
router.delete("/:id", Employee.deleteEmployee);

// Attendance routes
router.post("/attendance/scan", Employee.scanAttendance);
router.get("/attendance/records", Employee.getAttendance);

// Salary routes
router.post("/salary/calculate", Employee.calculateSalary);

// QR code routes
router.get("/qr/:qrData", Employee.getEmployeeByQR);

// ID Card routes
router.get("/id-card/:id", Employee.generateIDCard);

// Report routes
router.get("/reports/monthly", Employee.getMonthlyReport);

module.exports = router;