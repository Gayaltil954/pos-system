// frontend/src/Components/EmployeeManagement/ViewEmployee.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./ViewEmployee.css";

const BASE = "http://localhost:5000";

const ViewEmployee = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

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

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this employee?")) return;
    try {
      await axios.delete(`${BASE}/employee/${id}`);
      setEmployees(employees.filter((emp) => emp._id !== id));
      alert("Employee deleted successfully!");
    } catch (err) {
      console.error("Error deleting employee:", err);
      alert("Failed to delete employee.");
    }
  };

  const handleUpdate = (id) => {
    navigate(`/employee/update-employee/${id}`);
  };

  const handleViewIDCard = (id) => {
    navigate(`/employee/id-card/${id}`);
  };

  const getImageSrc = (imgPath) => {
    if (!imgPath) return "";
    if (imgPath.startsWith("http://") || imgPath.startsWith("https://")) return imgPath;
    return `${BASE}/${imgPath.replace(/^\/+/, "")}`;
  };

  const handleViewQR = (employee) => {
    navigate(`/employee/view-qr/${employee._id}`, { state: { employee } });
  };

  return (
    <div className="ViewEmployee-container">
      <div className="ViewEmployee-header">
        <h2>Employee List</h2>
        <button 
          className="ViewEmployee-addBtn"
          onClick={() => navigate("/employee/add-employee")}
        >
          Add New Employee
        </button>
      </div>

      {loading && <div className="loading-spinner">Loading employees...</div>}
      {error && <p className="ViewEmployee-error">{error}</p>}
      
      {!loading && !error && employees.length === 0 && (
        <div className="no-data">
          <p>No employees found.</p>
          <button 
            className="ViewEmployee-addBtn"
            onClick={() => navigate("/employee/add-employee")}
          >
            Add First Employee
          </button>
        </div>
      )}

      {!loading && !error && employees.length > 0 && (
        <div className="ViewEmployee-table-container">
          <table className="ViewEmployee-table">
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Photo</th>
                <th>Name</th>
                <th>Email</th>
                <th>Position</th>
                <th>Age</th>
                <th>Basic Salary</th>
                <th>OT Rate</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp._id}>
                  <td className="employee-id">{emp.Employee_ID}</td>
                  <td>
                    {emp.Add_Image ? (
                      <img
                        src={getImageSrc(emp.Add_Image)}
                        alt={emp.firstName}
                        className="ViewEmployee-photo"
                      />
                    ) : (
                      "No Photo"
                    )}
                  </td>
                  <td>{emp.firstName} {emp.lastName}</td>
                  <td>{emp.email}</td>
                  <td className="position">{emp.position}</td>
                  <td>{emp.age}</td>
                  <td className="salary">LKR {emp.basicSalary?.toLocaleString()}</td>
                  <td className="ot-rate">LKR {emp.otRate}/hr</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="ViewEmployee-idCardBtn"
                        onClick={() => handleViewIDCard(emp._id)}
                        title="View ID Card"
                      >
                        ID Card
                      </button>
                      <button
                        className="ViewEmployee-qrBtn"
                        onClick={() => handleViewQR(emp)}
                        title="View QR Code"
                      >
                        QR Code
                      </button>
                      <button
                        className="ViewEmployee-updateBtn"
                        onClick={() => handleUpdate(emp._id)}
                        title="Update Employee"
                      >
                        Update
                      </button>
                      <button
                        className="ViewEmployee-deleteBtn"
                        onClick={() => handleDelete(emp._id)}
                        title="Delete Employee"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ViewEmployee;