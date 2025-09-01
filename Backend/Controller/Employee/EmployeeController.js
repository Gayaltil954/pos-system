const Employee = require("../../Model/Employee/EmployeeModel");

// ✅ Get all employees
const getAllEmployees = async (req, res) => {
    try {
        const employees = await Employee.find();
        if (!employees || employees.length === 0) {
            return res.status(404).json({ message: "No Employees Found" });
        }
        return res.status(200).json({ employees });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server Error", error: err.message });
    }
};

// ✅ Add new employee
const addEmployee = async (req, res) => {
    const { firstName, lastName, email, position, Employee_ID, age, address, Add_Image } = req.body;
    try {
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
        console.error(err);
        return res.status(500).json({ message: "Unable To Add Employee", error: err.message });
    }
};

// ✅ Get employee by ID
const getById = async (req, res) => {
    const id = req.params.id;
    try {
        const employee = await Employee.findById(id);
        if (!employee) {
            return res.status(404).json({ message: "No Employee Found" });
        }
        return res.status(200).json({ employee });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server Error", error: err.message });
    }
};

// ✅ Update employee
const updateEmployee = async (req, res) => {
    const id = req.params.id;
    const { firstName, lastName, email, position, Employee_ID, age, address, Add_Image } = req.body;
    try {
        const employee = await Employee.findByIdAndUpdate(
            id,
            { firstName, lastName, email, position, Employee_ID, age, address, Add_Image },
            { new: true }
        );
        if (!employee) {
            return res.status(404).json({ message: "Unable To Update Employee By this ID" });
        }
        return res.status(200).json({ employee });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server Error", error: err.message });
    }
};

// ✅ Delete employee
const deleteEmployee = async (req, res) => {
    const id = req.params.id;
    try {
        const employee = await Employee.findByIdAndDelete(id);
        if (!employee) {
            return res.status(404).json({ message: "Unable To Delete Employee By this ID" });
        }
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
