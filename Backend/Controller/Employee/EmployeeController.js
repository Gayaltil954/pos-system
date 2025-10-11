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

// Send Welcome Email
const SendWelcomeEmail = async (employee) => {
    try {
        const transporter = nodemailer.createTransporter({
            service: "gmail",
            auth: {
                user: "your-email@gmail.com",
                pass: "your-email-password",
            },
        });

        const mailOptions = {
            from: "your-email@gmail.com",
            to: employee.email,
            subject: "Welcome to Our Cafe!",
            html: `
                <h2>Welcome to Our Cafe Team!</h2>
                <p>Hello ${employee.firstName},</p>
                <p>Your Employee ID: <strong>${employee.Employee_ID}</strong></p>
                <p>Position: <strong>${employee.position}</strong></p>
                <p>Basic Salary: <strong>Rs. ${employee.basicSalary.toLocaleString()}</strong></p>
                <p>Overtime Rate: <strong>Rs. ${employee.otRate}/hour</strong></p>
                <p>Please use your QR code for attendance tracking.</p>
                <p>Regards,<br/>Cafe HR Team</p>
            `,
        };

        await transporter.sendMail(mailOptions);
        console.log("Email sent to:", employee.email);
    } catch (error) {
        console.error("Error sending email:", error);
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
        SendWelcomeEmail(employee);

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

// Update employee
const updateEmployee = async (req, res) => {
    try {
        const { firstName, lastName, email, position, age, address, basicSalary, otRate } = req.body;
        const updateData = { firstName, lastName, email, position, age, address };
        
        if (req.file) {
            updateData.Add_Image = req.file.path;
        }
        
        // Update salary fields if provided
        if (basicSalary) updateData.basicSalary = basicSalary;
        if (otRate) updateData.otRate = otRate;

        const employee = await Employee.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true }
        );
        if (!employee) return res.status(404).json({ message: "No Employee Found" });

        return res.status(200).json({
            employee,
            message: "Employee updated successfully"
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Unable To Update Employee", error: err.message });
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
            
            // Calculate overtime (more than 8 hours is standard work day)
            attendance.overtimeHours = Math.max(0, workedHours - 8);
            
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

        attendanceRecords.forEach(record => {
            totalWorkedHours += record.workedHours;
            totalOvertimeHours += record.overtimeHours;
            presentDays++;
        });

        const basicSalary = employee.basicSalary;
        const dailyRate = basicSalary / 26; // Assuming 26 working days per month
        const regularSalary = presentDays * (dailyRate / 8 * 8); // 8 hours per day
        const overtimePay = totalOvertimeHours * employee.otRate;
        const totalSalary = regularSalary + overtimePay;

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
            regularHours: parseFloat((totalWorkedHours - totalOvertimeHours).toFixed(2)),
            totalOvertimeHours: parseFloat(totalOvertimeHours.toFixed(2)),
            dailyRate: parseFloat(dailyRate.toFixed(2)),
            regularSalary: parseFloat(regularSalary.toFixed(2)),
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
            
            const dailyRate = employee.basicSalary / 26;
            const regularSalary = presentDays * (dailyRate / 8 * 8);
            const overtimePay = totalOvertime * employee.otRate;
            const totalSalary = regularSalary + overtimePay;

            return {
                employee: `${employee.firstName} ${employee.lastName}`,
                position: employee.position,
                Employee_ID: employee.Employee_ID,
                presentDays,
                totalOvertime: parseFloat(totalOvertime.toFixed(2)),
                basicSalary: employee.basicSalary,
                regularSalary: parseFloat(regularSalary.toFixed(2)),
                overtimePay: parseFloat(overtimePay.toFixed(2)),
                totalSalary: parseFloat(totalSalary.toFixed(2))
            };
        });

        const summary = {
            totalEmployees: employees.length,
            totalBasicSalary: reportData.reduce((sum, emp) => sum + emp.basicSalary, 0),
            totalOvertimePay: reportData.reduce((sum, emp) => sum + emp.overtimePay, 0),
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

exports.getAllEmployees = getAllEmployees;
exports.addEmployee = addEmployee;
exports.getById = getById;
exports.updateEmployee = updateEmployee;
exports.deleteEmployee = deleteEmployee;
exports.scanAttendance = scanAttendance;
exports.getAttendance = getAttendance;
exports.calculateSalary = calculateSalary;
exports.getEmployeeByQR = getEmployeeByQR;
exports.generateIDCard = generateIDCard;
exports.getMonthlyReport = getMonthlyReport;