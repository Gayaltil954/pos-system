// Backend/Controller/Employee/EmployeeController.js
const Employee = require("../../Model/Employee/EmployeeModel");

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
      Add_Image
    });

    await employee.save();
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
    // NOTE: for updating image with file upload, add multer to PUT route too.
    const employee = await Employee.findByIdAndUpdate(id, req.body, { new: true });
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
