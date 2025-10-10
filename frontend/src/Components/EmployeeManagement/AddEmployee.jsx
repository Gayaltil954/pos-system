// frontend/src/Components/EmployeeManagement/AddEmployee.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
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
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Generate random 4-digit number
  const generateEmployeeID = () => {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    return `EMP${randomNum}`;
  };

  useEffect(() => {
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
    setLoading(true);
    
    try {
      const data = new FormData();
      data.append("firstName", formData.firstName);
      data.append("lastName", formData.lastName);
      data.append("email", formData.email);
      data.append("position", formData.position);
      data.append("Employee_ID", formData.Employee_ID);
      data.append("age", formData.age);
      data.append("address", formData.address);
      data.append("Add_Image", formData.Add_Image);

      const response = await axios.post("http://localhost:5000/employee", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setMessage("✅ Employee Added Successfully! QR Code generated and email sent!");

      // Reset form
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        position: "",
        Employee_ID: generateEmployeeID(),
        age: "",
        address: "",
        Add_Image: null,
      });

      setTimeout(() => {
        navigate("/employee/viewemployee");
      }, 2000);

    } catch (error) {
      setMessage(
        "❌ Failed to add employee: " +
          (error.response?.data?.message || error.message)
      );
    }
    
    setLoading(false);
  };

  return (
    <div className="AddEmployee-container">
      <h2 className="AddEmployee-title">Add New Employee</h2>
      {message && <p className={`AddEmployee-message ${message.includes('❌') ? 'error' : 'success'}`}>{message}</p>}

      <form
        onSubmit={handleSubmit}
        className="AddEmployee-form"
        encType="multipart/form-data"
      >
        <div className="AddEmployee-form-row">
          <div className="AddEmployee-group">
            <label>First Name *</label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="AddEmployee-group">
            <label>Last Name *</label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="AddEmployee-form-row">
          <div className="AddEmployee-group">
            <label>Email *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="AddEmployee-group">
            <label>Position *</label>
            <select
              name="position"
              value={formData.position}
              onChange={handleChange}
              required
            >
              <option value="">-- Select Position --</option>
              <option value="Café Manager">Café Manager</option>
              <option value="Shift Supervisor">Shift Supervisor</option>
              <option value="Inventory Manager">Inventory Manager</option>
              <option value="Manager">Manager</option>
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
        </div>

        <div className="AddEmployee-form-row">
          <div className="AddEmployee-group">
            <label>Employee ID *</label>
            <input 
              type="text" 
              name="Employee_ID" 
              value={formData.Employee_ID} 
              readOnly 
              className="readonly-input"
            />
            <small>Auto-generated Employee ID</small>
          </div>

          <div className="AddEmployee-group">
            <label>Age *</label>
            <input
              type="number"
              name="age"
              value={formData.age}
              onChange={handleChange}
              min="18"
              max="70"
              required
            />
          </div>
        </div>

        <div className="AddEmployee-group full-width">
          <label>Address *</label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            rows="3"
            required
          />
        </div>

        <div className="AddEmployee-group full-width">
          <label>Upload Profile Picture *</label>
          <input
            type="file"
            name="Add_Image"
            onChange={handleChange}
            accept="image/*"
            required
          />
          <small>Please upload a clear portrait photo for ID card</small>
        </div>

        <button 
          type="submit" 
          className="AddEmployee-btn"
          disabled={loading}
        >
          {loading ? "Adding Employee..." : "Add Employee & Generate QR Code"}
        </button>
      </form>
    </div>
  );
};

export default AddEmployee;