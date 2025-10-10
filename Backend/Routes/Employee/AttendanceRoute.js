const express = require("express");
const router = express.Router();
const attendanceController = require("../../Controller/Employee/AttendanceController");

router.post("/", attendanceController.createAttendance);
router.get("/", attendanceController.getAllAttendance);
router.get("/:code", attendanceController.getAttendanceByEmployee);
// IoT endpoints
router.post("/scan", attendanceController.scanEvent);
router.get("/work/:code", attendanceController.getDailyWork);

module.exports = router;
