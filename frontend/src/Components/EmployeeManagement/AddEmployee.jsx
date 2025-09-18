// frontend/src/Components/EmployeeManagement/AddEmployee.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom"; // ✅ Import navigate hook
import "./AddEmployee.css";

const AddEmployee = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    position: "",
    Employee_ID: "",
    age: "",
    address: "",
    Add_Image: null,
  });

  const [message, setMessage] = useState("");
  const navigate = useNavigate(); // ✅ Initialize navigate

  // Generate random 4-digit number
  const generateEmployeeID = () => {
    const randomNum = Math.floor(1000 + Math.random() * 9000); // 1000–9999
    return `EM${randomNum}`;
  };

  useEffect(() => {
    // Auto-generate Employee ID when component loads
    setFormData((prev) => ({ ...prev, Employee_ID: generateEmployeeID() }));
  }, []);

  const handleChange = (e) => {
    if (e.target.name === "Add_Image") {
      setFormData({ ...formData, Add_Image: e.target.files[0] });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // ✅ MUST: send multipart/form-data
      const data = new FormData();
      data.append("firstName", formData.firstName);
      data.append("lastName", formData.lastName);
      data.append("email", formData.email);
      data.append("position", formData.position);
      data.append("Employee_ID", formData.Employee_ID);
      data.append("age", formData.age);
      data.append("address", formData.address);
      data.append("Add_Image", formData.Add_Image);

      await axios.post("http://localhost:5000/employee", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
setMessage("Employee Added Successfully! Email sent to employee..!");


      // ✅ Reset form
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        position: "",
        Employee_ID: generateEmployeeID(), // regenerate new ID
        age: "",
        address: "",
        Add_Image: null,
      });

      // ✅ Navigate after success
     
        navigate("/viewemployee");
      
    } catch (error) {
      setMessage(
        "❌ Failed to add employee: " +
          (error.response?.data?.message || error.message)
      );
    }
  };

  
  return (
    <div className="form-container">
      <h2 className="form-title">Add New Employee</h2>
      {message && <p className="form-message">{message}</p>}

      <form
        onSubmit={handleSubmit}
        className="employee-form"
        encType="multipart/form-data"
      >
        <div className="form-group">
          <label>First Name</label>
          <input
            type="text"
            name="firstName"
            value={formData.firstName}
            placeholder=""
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Last Name</label>
          <input
            type="text"
            name="lastName"
            value={formData.lastName}
            placeholder=""
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            placeholder=""
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Position</label>
          <select
            name="position"
            value={formData.position}
            placeholder=""
            onChange={handleChange}
            required
          >
            <option value="">-- Select Position --</option>
            <option value="Café Manager">Café Manager</option>
            <option value="Shift Supervisor">Shift Supervisor</option>
            <option value="Inventory Manager">Inventory Manager</option>
            <option value="HR Coordinator">HR Coordinator</option>
            <option value="Barista">Barista</option>
            <option value="Cashier">Cashier</option>
            <option value="Waiter/Waitress">Waiter/Waitress</option>
            <option value="Host/Hostess">Host/Hostess</option>
            <option value="Chef/Cook">Chef/Cook</option>
            <option value="Kitchen Assistant">Kitchen Assistant</option>
            <option value="Dishwasher/Cleaner">Dishwasher/Cleaner</option>
          </select>
        </div>

        <div className="form-group">
          <label>Employee ID</label>
          <input
            type="text"
            name="Employee_ID"
            value={formData.Employee_ID}
            placeholder=""
            readOnly
          />
        </div>

        <div className="form-group">
          <label>Age</label>
          <input
            type="number"
            name="age"
            placeholder=""
            value={formData.age}
            onChange={handleChange}
            min="18"
            max="70"
            required
          />
        </div>

        <div className="form-group">
          <label>Address</label>
          <textarea
            name="address"
            placeholder=""
            value={formData.address}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Upload Image</label>
          <input
            type="file"
            name="Add_Image"
            placeholder=""
            onChange={handleChange}
            accept="image/*"
            required
          />
        </div>

        <button type="submit" className="btn-submit">
          Add Employee
        </button>
      </form>
    </div>
  );
};

export default AddEmployee;
