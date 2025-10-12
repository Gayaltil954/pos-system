// Backend/Controller/Employee/EmployeeController.js
const Employee = require("../../Model/Employee/EmployeeModel");
const Attendance = require("../../Model/Employee/AttendanceModel");
const QRCode = require('qrcode');
const salaryConfig = require("../../config/SalaryConfig");
const nodemailer = require("nodemailer");
const path = require('path');
const fs = require('fs');

// Generate QR Code
const generateQRCode = async (employeeId) => {
    try {
        const qrData = `EMP:${employeeId}`;
        const qrCodePath = path.join('uploads', 'qrcodes', `${employeeId}.png`);
        
        const dir = path.dirname(qrCodePath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        
        await QRCode.toFile(qrCodePath, qrData);
        return qrCodePath;
    } catch (error) {
        console.error("QR Code generation error:", error);
        throw error;
    }
};

// Get all employees
const getAllEmployees = async (req, res) => {
    try {
        const employees = await Employee.find().sort({ createdAt: -1 });
        return res.status(200).json({ employees });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server Error", error: err.message });
    }
};

// Add new employee
const addEmployee = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "Employee image is required" });
        }

        const { firstName, lastName, email, position, Employee_ID, age, address } = req.body;
        const Add_Image = req.file.path;

        // Check if employee already exists
        const existingEmployee = await Employee.findOne({ 
            $or: [{ email }, { Employee_ID }] 
        });
        
        if (existingEmployee) {
            return res.status(400).json({ 
                message: "Employee with this email or ID already exists" 
            });
        }

        // Get salary configuration
        const salaryInfo = salaryConfig[position] || { basic: 25000, otRate: 100 };

        // Generate QR code
        const qrCode = await generateQRCode(Employee_ID);

        const employee = new Employee({
            firstName,
            lastName,
            email,
            position,
            Employee_ID,
            age,
            address,
            Add_Image,
            qrCode,
            basicSalary: salaryInfo.basic,
            otRate: salaryInfo.otRate
        });

        await employee.save();

        return res.status(201).json({ 
            employee,
            message: "Employee added successfully with QR code"
        });
    } catch (err) {
        console.error("Add employee error:", err);
        return res.status(500).json({ message: "Unable To Add Employee", error: err.message });
    }
};

// Get employee by ID
const getById = async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);
        if (!employee) return res.status(404).json({ message: "No Employee Found" });
        return res.status(200).json({ employee });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server Error", error: err.message });
    }
};

// Update employee - COMPLETELY FIXED VERSION
const updateEmployee = async (req, res) => {
    try {
        console.log("Update request received for ID:", req.params.id);
        console.log("Request body:", req.body);
        console.log("File:", req.file);

        const { firstName, lastName, email, position, age, address } = req.body;
        
        // Validate required fields
        if (!firstName || !lastName || !email || !position || !age || !address) {
            return res.status(400).json({ 
                message: "All fields are required" 
            });
        }

        // Find employee first
        const existingEmployee = await Employee.findById(req.params.id);
        if (!existingEmployee) {
            return res.status(404).json({ message: "Employee not found" });
        }

        // Check if email is being changed to an existing one (excluding current employee)
        if (email !== existingEmployee.email) {
            const emailExists = await Employee.findOne({ 
                email: email.trim(), 
                _id: { $ne: req.params.id } 
            });
            if (emailExists) {
                return res.status(400).json({ 
                    message: "Another employee with this email already exists" 
                });
            }
        }

        // Prepare update data
        const updateData = { 
            firstName: firstName.trim(), 
            lastName: lastName.trim(), 
            email: email.trim().toLowerCase(), 
            position: position.trim(), 
            age: parseInt(age), 
            address: address.trim()
        };

        // Handle image update if new file is provided
        if (req.file) {
            console.log("New image provided:", req.file.path);
            
            // Delete old image if it exists and is not the default
            if (existingEmployee.Add_Image && 
                fs.existsSync(existingEmployee.Add_Image) &&
                !existingEmployee.Add_Image.includes('default')) {
                try {
                    fs.unlinkSync(existingEmployee.Add_Image);
                    console.log("Old image deleted:", existingEmployee.Add_Image);
                } catch (fileError) {
                    console.error("Error deleting old image:", fileError);
                }
            }
            updateData.Add_Image = req.file.path;
        }

        // Update salary if position changed
        if (position !== existingEmployee.position) {
            const salaryInfo = salaryConfig[position] || { basic: 25000, otRate: 100 };
            updateData.basicSalary = salaryInfo.basic;
            updateData.otRate = salaryInfo.otRate;
            console.log("Salary updated for new position:", position);
        }

        // Perform the update
        const updatedEmployee = await Employee.findByIdAndUpdate(
            req.params.id,
            updateData,
            { 
                new: true, 
                runValidators: true 
            }
        );

        if (!updatedEmployee) {
            return res.status(404).json({ message: "Employee not found after update" });
        }

        console.log("Employee updated successfully:", updatedEmployee._id);

        return res.status(200).json({
            employee: updatedEmployee,
            message: "Employee updated successfully"
        });

    } catch (err) {
        console.error("Update employee error:", err);
        
        // Handle specific MongoDB errors
        if (err.name === 'ValidationError') {
            const errors = Object.values(err.errors).map(error => error.message);
            return res.status(400).json({ 
                message: "Validation Error", 
                error: errors.join(', ') 
            });
        }
        
        if (err.code === 11000) {
            return res.status(400).json({ 
                message: "Duplicate field value entered" 
            });
        }

        return res.status(500).json({ 
            message: "Unable To Update Employee", 
            error: err.message 
        });
    }
};

// Delete employee
const deleteEmployee = async (req, res) => {
    try {
        const employee = await Employee.findByIdAndDelete(req.params.id);
        if (!employee) return res.status(404).json({ message: "Unable To Delete Employee By this ID" });
        
        // Delete associated QR code
        if (employee.qrCode && fs.existsSync(employee.qrCode)) {
            fs.unlinkSync(employee.qrCode);
        }
        
        // Delete associated image
        if (employee.Add_Image && fs.existsSync(employee.Add_Image)) {
            fs.unlinkSync(employee.Add_Image);
        }
        
        return res.status(200).json({ message: "Employee Successfully Deleted" });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server Error", error: err.message });
    }
};

// Scan QR Code for Attendance
const scanAttendance = async (req, res) => {
    try {
        const { qrData } = req.body;
        const currentTime = new Date();
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Extract employee ID from QR data
        const employeeId = qrData.replace('EMP:', '');
        
        const employee = await Employee.findOne({ Employee_ID: employeeId });
        if (!employee) {
            return res.status(404).json({ message: "Employee not found" });
        }

        // Check existing attendance for today
        let attendance = await Attendance.findOne({
            employeeId: employee._id,
            date: { $gte: today }
        });

        if (!attendance) {
            // First scan - Check In
            attendance = new Attendance({
                employeeId: employee._id,
                Employee_ID: employee.Employee_ID,
                checkIn: currentTime,
                date: today
            });
            
            await attendance.save();
            
            return res.status(200).json({
                message: `Checked in successfully at ${currentTime.toLocaleTimeString()}`,
                type: 'checkin',
                time: currentTime,
                employee: {
                    name: `${employee.firstName} ${employee.lastName}`,
                    position: employee.position,
                    Employee_ID: employee.Employee_ID
                }
            });
        } else if (!attendance.checkOut) {
            // Second scan - Check Out
            attendance.checkOut = currentTime;
            
            // Calculate worked hours
            const workedMs = currentTime - attendance.checkIn;
            const workedHours = workedMs / (1000 * 60 * 60);
            attendance.workedHours = parseFloat(workedHours.toFixed(2));
            
            // Calculate overtime (more than 5 hours)
            attendance.overtimeHours = Math.max(0, workedHours - 5);
            
            await attendance.save();
            
            return res.status(200).json({
                message: `Checked out successfully at ${currentTime.toLocaleTimeString()}. Worked: ${attendance.workedHours} hours`,
                type: 'checkout',
                time: currentTime,
                workedHours: attendance.workedHours,
                overtimeHours: attendance.overtimeHours,
                employee: {
                    name: `${employee.firstName} ${employee.lastName}`,
                    position: employee.position,
                    Employee_ID: employee.Employee_ID
                }
            });
        } else {
            return res.status(400).json({ message: "Already checked out for today" });
        }
    } catch (err) {
        console.error("Attendance scan error:", err);
        return res.status(500).json({ message: "Attendance scan failed", error: err.message });
    }
};

// Get attendance records
const getAttendance = async (req, res) => {
    try {
        const { employeeId, month, year } = req.query;
        
        let query = {};
        if (employeeId && employeeId !== 'all') {
            query.employeeId = employeeId;
        }
        
        if (month && year) {
            const startDate = new Date(year, month - 1, 1);
            const endDate = new Date(year, month, 0);
            query.date = { $gte: startDate, $lte: endDate };
        }

        const attendance = await Attendance.find(query)
            .populate('employeeId', 'firstName lastName position Employee_ID')
            .sort({ date: -1, checkIn: -1 });

        return res.status(200).json({ attendance });
    } catch (err) {
        console.error("Get attendance error:", err);
        return res.status(500).json({ message: "Failed to fetch attendance", error: err.message });
    }
};

// Calculate Salary
const calculateSalary = async (req, res) => {
    try {
        const { employeeId, month, year } = req.body;
        
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0);
        
        const employee = await Employee.findById(employeeId);
        if (!employee) {
            return res.status(404).json({ message: "Employee not found" });
        }

        const attendanceRecords = await Attendance.find({
            employeeId: employeeId,
            date: { $gte: startDate, $lte: endDate },
            checkOut: { $exists: true }
        });

        let totalWorkedHours = 0;
        let totalOvertimeHours = 0;
        let presentDays = 0;
        let regularHours = 0;

        attendanceRecords.forEach(record => {
            totalWorkedHours += record.workedHours;
            totalOvertimeHours += record.overtimeHours;
            regularHours += Math.min(record.workedHours, 5);
            presentDays++;
        });

        const basicSalary = employee.basicSalary;
        const overtimePay = totalOvertimeHours * employee.otRate;
        const totalSalary = overtimePay;

        const salaryReport = {
            employee: {
                name: `${employee.firstName} ${employee.lastName}`,
                position: employee.position,
                Employee_ID: employee.Employee_ID
            },
            period: `${month}/${year}`,
            basicSalary,
            presentDays,
            totalWorkedHours: parseFloat(totalWorkedHours.toFixed(2)),
            regularHours: parseFloat(regularHours.toFixed(2)),
            totalOvertimeHours: parseFloat(totalOvertimeHours.toFixed(2)),
            overtimePay: parseFloat(overtimePay.toFixed(2)),
            totalSalary: parseFloat(totalSalary.toFixed(2)),
            otRate: employee.otRate
        };

        return res.status(200).json({ salaryReport });
    } catch (err) {
        console.error("Salary calculation error:", err);
        return res.status(500).json({ message: "Salary calculation failed", error: err.message });
    }
};

// Get employee by QR code
const getEmployeeByQR = async (req, res) => {
    try {
        const { qrData } = req.params;
        const employeeId = qrData.replace('EMP:', '');
        
        const employee = await Employee.findOne({ Employee_ID: employeeId });
        if (!employee) {
            return res.status(404).json({ message: "Employee not found" });
        }

        return res.status(200).json({ employee });
    } catch (err) {
        console.error("Get employee by QR error:", err);
        return res.status(500).json({ message: "Failed to fetch employee", error: err.message });
    }
};

// Generate ID Card for Employee
const generateIDCard = async (req, res) => {
    try {
        const { id } = req.params;
        const employee = await Employee.findById(id);
        
        if (!employee) {
            return res.status(404).json({ message: "Employee not found" });
        }

        // Return employee data for ID card generation
        const idCardData = {
            firstName: employee.firstName,
            lastName: employee.lastName,
            position: employee.position,
            Employee_ID: employee.Employee_ID,
            joinDate: employee.joinDate,
            qrCode: employee.qrCode,
            image: employee.Add_Image
        };

        return res.status(200).json({ idCardData });
    } catch (err) {
        console.error("ID Card generation error:", err);
        return res.status(500).json({ message: "Failed to generate ID card", error: err.message });
    }
};

// Get monthly reports
const getMonthlyReport = async (req, res) => {
    try {
        const { month, year } = req.query;
        
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0);

        // Get all employees
        const employees = await Employee.find();
        
        // Get attendance for the month
        const attendance = await Attendance.find({
            date: { $gte: startDate, $lte: endDate }
        }).populate('employeeId', 'firstName lastName position basicSalary otRate');

        // Calculate report data
        const reportData = employees.map(employee => {
            const empAttendance = attendance.filter(a => a.employeeId._id.toString() === employee._id.toString());
            const presentDays = empAttendance.filter(a => a.checkOut).length;
            const totalOvertime = empAttendance.reduce((sum, a) => sum + a.overtimeHours, 0);
            const overtimePay = totalOvertime * employee.otRate;
            const totalSalary = employee.basicSalary + overtimePay;

            return {
                employee: `${employee.firstName} ${employee.lastName}`,
                position: employee.position,
                Employee_ID: employee.Employee_ID,
                presentDays,
                totalOvertime: parseFloat(totalOvertime.toFixed(2)),
                basicSalary: employee.basicSalary,
                overtimePay: parseFloat(overtimePay.toFixed(2)),
                totalSalary: parseFloat(totalSalary.toFixed(2))
            };
        });

        const summary = {
            totalEmployees: employees.length,
            totalSalary: reportData.reduce((sum, emp) => sum + emp.totalSalary, 0),
            totalOvertime: reportData.reduce((sum, emp) => sum + emp.totalOvertime, 0),
            period: `${month}/${year}`
        };

        return res.status(200).json({ report: reportData, summary });
    } catch (err) {
        console.error("Monthly report error:", err);
        return res.status(500).json({ message: "Failed to generate report", error: err.message });
    }
};

module.exports = {
    getAllEmployees,
    addEmployee,
    getById,
    updateEmployee,
    deleteEmployee,
    scanAttendance,
    getAttendance,
    calculateSalary,
    getEmployeeByQR,
    generateIDCard,
    getMonthlyReport
};