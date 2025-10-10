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

// ✅ CREATE (with file upload) — keep ONLY this POST
router.post("/", upload.single("Add_Image"), Employee.addEmployee);

// ✅ READ
router.get("/", Employee.getAllEmployees);
router.get("/:id", Employee.getById);

// ✅ UPDATE
router.put("/:id", upload.single("Add_Image"), Employee.updateEmployee);

// ✅ DELETE
router.delete("/:id", Employee.deleteEmployee);

// IoT enrollment helpers
router.get("/enroll/pending", Employee.listEnrollPending);
router.post("/enroll/assign", Employee.assignFingerprint);

module.exports = router;
