// Backend/Routes/Employee/EmployeeRoutes.js
const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const EmployeeController = require("../../Controller/Employee/EmployeeController");

// Fixed Multer storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = "uploads/";
    // Create directory if it doesn't exist
    const fs = require('fs');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, "employee-" + uniqueSuffix + ext);
  }
});

// File filter for images only
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Employee routes
router.post("/", upload.single("Add_Image"), EmployeeController.addEmployee);
router.get("/", EmployeeController.getAllEmployees);
router.get("/:id", EmployeeController.getById);
router.put("/:id", upload.single("Add_Image"), EmployeeController.updateEmployee); // FIXED: Added multer middleware
router.delete("/:id", EmployeeController.deleteEmployee);

// Attendance routes
router.post("/attendance/scan", EmployeeController.scanAttendance);
router.get("/attendance/records", EmployeeController.getAttendance);

// Salary routes
router.post("/salary/calculate", EmployeeController.calculateSalary);

// QR code routes
router.get("/qr/:qrData", EmployeeController.getEmployeeByQR);

// ID Card routes
router.get("/id-card/:id", EmployeeController.generateIDCard);

// Report routes
router.get("/reports/monthly", EmployeeController.getMonthlyReport);

// Error handling middleware for multer
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File too large. Maximum size is 5MB.' });
    }
  }
  res.status(400).json({ message: error.message });
});

module.exports = router;