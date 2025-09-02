// frontend/src/Components/EmployeeManagement/ViewEmployee.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import "./ViewEmployee.css";

const BASE = "http://localhost:5000";

const ViewEmployee = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await axios.get(`${BASE}/employee`);
      setEmployees(response.data.employees || []);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching employees:", err);
      setError("Failed to fetch employees.");
      setLoading(false);
    }
  };

  // Delete Employee
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this employee?")) return;
    try {
      await axios.delete(`${BASE}/employee/${id}`);
      setEmployees(employees.filter((emp) => emp._id !== id));
    } catch (err) {
      console.error("Error deleting employee:", err);
      alert("Failed to delete employee.");
    }
  };

  // Redirect to Update Page
  const handleUpdate = (id) => {
    window.location.href = `/update-employee/${id}`;
  };

  // Ensure img src is absolute URL
  const getImageSrc = (imgPath) => {
    if (!imgPath) return "";
    if (imgPath.startsWith("http://") || imgPath.startsWith("https://")) return imgPath;
    return `${BASE}/${imgPath.replace(/^\/+/, "")}`;
  };

  return (
    <div className="view-employee-container">
      <h2>Employee List</h2>
      {loading && <p>Loading employees...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && employees.length === 0 && <p>No employees found.</p>}
      {!loading && !error && employees.length > 0 && (
        <table className="employee-table">
          <thead>
            <tr>
              <th>Employee ID</th>
              <th>Photo</th>
              <th>Name</th>
              <th>Email</th>
              <th>Position</th>
              <th>Age</th>
              <th>Address</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => (
              <tr key={emp._id}>
                <td>{emp.Employee_ID}</td>
                <td>
                  {emp.Add_Image ? (
                    <img
                      src={getImageSrc(emp.Add_Image)}
                      alt={emp.firstName}
                      className="employee-photo"
                    />
                  ) : (
                    "No Photo"
                  )}
                </td>
                <td>{emp.firstName} {emp.lastName}</td>
                <td>{emp.email}</td>
                <td>{emp.position}</td>
                <td>{emp.age}</td>
                <td>{emp.address}</td>
                <td>
                  <button
                    className="update-btn"
                    onClick={() => handleUpdate(emp._id)}
                  >
                    Update
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(emp._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ViewEmployee;
