const Attendance = require("../../Model/Employee/AttendanceModel");
const Employee = require("../../Model/Employee/EmployeeModel");
const TimeLog = require("../../Model/Employee/TimeLogModel");

// Helper: date string YYYY-MM-DD
const toDay = (d) => new Date(d).toISOString().slice(0, 10);

// Create a new attendance record
exports.createAttendance = async (req, res) => {
  try {
    const { employeeId, date, status } = req.body;

    // Optional: Validate employee exists
    // const emp = await Employee.findOne({ employeeCode: employeeId });
    // if (!emp) return res.status(404).json({ error: "Employee not found" });

    const attendance = new Attendance({
      employeeId,
      date: new Date(date),
      status
    });

    await attendance.save();
    res.status(201).json(attendance);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message });
  }
};

// Get all attendance records with employee names
exports.getAllAttendance = async (req, res) => {
  try {
    const records = await Attendance.find().sort({ date: -1 });

    const withNames = await Promise.all(
      records.map(async rec => {
        const emp = await Employee.findOne({ employeeCode: rec.employeeId });
        return {
          ...rec.toObject(),
          employeeName: emp ? `${emp.firstName} ${emp.lastName}` : rec.employeeId
        };
      })
    );

    res.json(withNames);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// Get attendance by employee code
exports.getAttendanceByEmployee = async (req, res) => {
  try {
    const { code } = req.params;
    const records = await Attendance.find({ employeeId: code }).sort({ date: -1 });
    res.json(records);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// IoT: check-in/out toggle by Employee_ID or fingerprintId
exports.scanEvent = async (req, res) => {
  try {
    const { employeeId, fingerprintId, when } = req.body; // when optional, default now
    if (!employeeId && typeof fingerprintId !== "number") {
      return res.status(400).json({ error: "employeeId or fingerprintId required" });
    }

    const now = when ? new Date(when) : new Date();
    // Resolve employee by Employee_ID or fingerprintId
    let employee;
    if (employeeId) {
      employee = await Employee.findOne({ Employee_ID: employeeId });
    } else {
      employee = await Employee.findOne({ fingerprintId });
    }
    if (!employee) return res.status(404).json({ error: "Employee not found" });

    const day = toDay(now);

    // Find open timelog for today
    let log = await TimeLog.findOne({ employeeId: employee.Employee_ID, day, checkOut: { $exists: false } });
    if (!log) {
      // Perform check-in
      log = new TimeLog({ employeeId: employee.Employee_ID, fingerprintId: employee.fingerprintId, checkIn: now, day });
      await log.save();
      // fire socket event
      req.app.get("io")?.emit("attendance:checkin", { employeeId: employee.Employee_ID, name: `${employee.firstName} ${employee.lastName}` , checkIn: log.checkIn });
      return res.status(201).json({ action: "checkin", log });
    } else {
      // Perform check-out
      log.checkOut = now;
      await log.save();
      req.app.get("io")?.emit("attendance:checkout", { employeeId: employee.Employee_ID, name: `${employee.firstName} ${employee.lastName}`, checkOut: log.checkOut, workMinutes: log.workMinutes });
      return res.status(200).json({ action: "checkout", log });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// Aggregated working minutes per day for an employee
exports.getDailyWork = async (req, res) => {
  try {
    const { code } = req.params; // Employee_ID
    const logs = await TimeLog.find({ employeeId: code }).sort({ day: -1 });
    res.json(logs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};
