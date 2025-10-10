// Backend/Controller/Employee/EmployeeController.js
const Employee = require("../../Model/Employee/EmployeeModel");
const nodemailer = require("nodemailer");

// Send Welcome Email
const SendWelcomeEmail = async (employee) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: "your-email@gmail.com",       // your Gmail
        pass: "your-email-password",  // your Gmail password or App Password if 2FA is enabled
      },
    });

    const mailOptions = {
      from: "your-email@gmail.com",
      to: employee.email,
      subject: "Welcome to the Company!",
      text: `Hello ${employee.firstName},\n\nWelcome to the team! Your Employee ID is ${employee.Employee_ID}.\n\nRegards,\nCompany HR`,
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
    const employees = await Employee.find();
    // 200 with empty list is nicer for UIs
    return res.status(200).json({ employees });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server Error", error: err.message });
  }
};

// Add new employee (with file)
const addEmployee = async (req, res) => {
  try {
    // Debug logs (helpful if still failing)
    // console.log("BODY:", req.body);
    // console.log("FILE:", req.file);

    if (!req.file) {
      return res.status(400).json({ message: "Image not uploaded (field name must be 'Add_Image')." });
    }

    const { firstName, lastName, email, position, Employee_ID, age, address } = req.body;
    const Add_Image = req.file.path; // e.g. 'uploads/169...-photo.jpg'

    const employee = new Employee({
      firstName,
      lastName,
      email,
      position,
      Employee_ID,
      age,
      address,
      Add_Image,
      enrollPending: true
    });

    await employee.save();
    // Send welcome email (don't await, fire-and-forget)
    SendWelcomeEmail(employee);

    return res.status(201).json({ employee });
  } catch (err) {
    console.error("Add employee error:", err);
    // Send the real reason back to the client for visibility
    return res.status(500).json({ message: "Unable To Add Employee", error: err.message });
  }
};

// Get by ID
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

// Update
const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    // Support image update via multer
    const update = { ...req.body };
    if (req.file && req.file.path) {
      update.Add_Image = req.file.path;
    }
    // When setting fingerprintId, stop enrollment pending
    if (typeof update.fingerprintId !== "undefined") {
      update.enrollPending = false;
    }
    const employee = await Employee.findByIdAndUpdate(id, update, { new: true });
    if (!employee) return res.status(404).json({ message: "Unable To Update Employee By this ID" });
    return res.status(200).json({ employee });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server Error", error: err.message });
  }
};

// Delete
const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);
    if (!employee) return res.status(404).json({ message: "Unable To Delete Employee By this ID" });
    return res.status(200).json({ message: "Employee Successfully Deleted" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server Error", error: err.message });
  }
};

exports.getAllEmployees = getAllEmployees;
exports.addEmployee = addEmployee;
exports.getById = getById;
exports.updateEmployee = updateEmployee;
exports.deleteEmployee = deleteEmployee;

// IoT Enrollment helpers
// List employees pending enrollment
exports.listEnrollPending = async (req, res) => {
  try {
    const list = await Employee.find({ enrollPending: true }).select("firstName lastName email Employee_ID fingerprintId");
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Assign fingerprintId to employee by Employee_ID
exports.assignFingerprint = async (req, res) => {
  try {
    const { employeeId, fingerprintId } = req.body; // employeeId is Employee_ID string
    if (!employeeId || typeof fingerprintId !== "number") {
      return res.status(400).json({ error: "employeeId and numeric fingerprintId required" });
    }
    const emp = await Employee.findOneAndUpdate(
      { Employee_ID: employeeId },
      { fingerprintId, enrollPending: false },
      { new: true }
    );
    if (!emp) return res.status(404).json({ error: "Employee not found" });
    res.json(emp);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
