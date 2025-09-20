// frontend/src/Components/EmployeeManagement/UpdateEmployee.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import "./UpdateEmployee.css";

const BASE = "http://localhost:5000";

const UpdateEmployee = () => {
  const { id } = useParams();
  const navigate = useNavigate();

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

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const res = await axios.get(`${BASE}/employee/${id}`);
        const emp = res.data.employee;
        setFormData({
          firstName: emp.firstName,
          lastName: emp.lastName,
          email: emp.email,
          position: emp.position,
          Employee_ID: emp.Employee_ID,
          age: emp.age,
          address: emp.address,
          Add_Image: null,
        });
        setLoading(false);
      } catch (err) {
        console.error(err);
        setMessage("❌ Failed to load employee data");
        setLoading(false);
      }
    };
    fetchEmployee();
  }, [id]);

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
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== null) data.append(key, value);
      });

      await axios.put(`${BASE}/employee/${id}`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setMessage("✅ Employee updated successfully!");
      setTimeout(() => navigate("/employee/viewemployee"), 1500);
    } catch (err) {
      console.error(err);
      setMessage(
        "❌ Failed to update employee: " +
          (err.response?.data?.message || err.message)
      );
    }
  };

  if (loading) return <p>Loading employee data...</p>;

  return (
    <div className="UpdateEmployee-container">
      <h2 className="UpdateEmployee-title">Update Employee</h2>
      {message && <p className="UpdateEmployee-message">{message}</p>}

      <form onSubmit={handleSubmit} className="UpdateEmployee-form">
        <div className="UpdateEmployee-form-group">
          <label>First Name</label>
          <input
            type="text"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            required
          />
        </div>

        <div className="UpdateEmployee-form-group">
          <label>Last Name</label>
          <input
            type="text"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            required
          />
        </div>

        <div className="UpdateEmployee-form-group">
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="UpdateEmployee-form-group">
          <label>Position</label>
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

        <div className="UpdateEmployee-form-group">
          <label>Age</label>
          <input
            type="number"
            name="age"
            value={formData.age}
            onChange={handleChange}
            min={18}
            max={70}
            required
          />
        </div>

        <div className="UpdateEmployee-form-group">
          <label>Address</label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            required
          />
        </div>

        <div className="UpdateEmployee-form-group">
          <label>Upload New Image</label>
          <input
            type="file"
            name="Add_Image"
            onChange={handleChange}
            accept="image/*"
          />
        </div>

        <button type="submit" className="UpdateEmployee-btn">
          Update Employee
        </button>
      </form>
    </div>
  );
};

export default UpdateEmployee;
