// frontend/src/Components/EmployeeManagement/ViewEmployee.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./ViewEmployee.css";

const BASE = "http://localhost:5000";

const ViewEmployee = () => {
  const [kaviEmployees, setKaviEmployees] = useState([]);
  const [kaviLoading, setKaviLoading] = useState(true);
  const [kaviError, setKaviError] = useState("");
  const [kaviSearchTerm, setKaviSearchTerm] = useState("");
  const [kaviFilterPosition, setKaviFilterPosition] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    kaviFetchEmployees();
  }, []);

  const kaviFetchEmployees = async () => {
    try {
      const kaviResponse = await axios.get(`${BASE}/employee`);
      setKaviEmployees(kaviResponse.data.employees || []);
      setKaviLoading(false);
    } catch (err) {
      console.error("Error fetching employees:", err);
      setKaviError("Failed to fetch employees.");
      setKaviLoading(false);
    }
  };

  const kaviHandleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this employee?")) return;
    try {
      await axios.delete(`${BASE}/employee/${id}`);
      setKaviEmployees(kaviEmployees.filter((emp) => emp._id !== id));
      alert("Employee deleted successfully!");
    } catch (err) {
      console.error("Error deleting employee:", err);
      alert("Failed to delete employee.");
    }
  };

  const kaviHandleUpdate = (id) => {
    navigate(`/employee/update-employee/${id}`);
  };

  const kaviHandleViewIDCard = (id) => {
    navigate(`/employee/id-card/${id}`);
  };

  const kaviGetImageSrc = (imgPath) => {
    if (!imgPath) return "";
    if (imgPath.startsWith("http://") || imgPath.startsWith("https://")) return imgPath;
    return `${BASE}/${imgPath.replace(/^\/+/, "")}`;
  };

  // Calculate hourly rate from basic salary
  const kaviCalculateHourlyRate = (basicSalary) => {
    const kaviMonthlyHours = 8 * 22;
    const kaviHourlyRate = basicSalary / kaviMonthlyHours;
    return Math.round(kaviHourlyRate * 100) / 100;
  };

  // Filter employees based on search term and position
  const kaviFilteredEmployees = kaviEmployees.filter((emp) => {
    const kaviFullName = `${emp.firstName} ${emp.lastName}`.toLowerCase();
    const kaviMatchesSearch = kaviFullName.includes(kaviSearchTerm.toLowerCase()) ||
                            emp.Employee_ID.toLowerCase().includes(kaviSearchTerm.toLowerCase()) ||
                            emp.email.toLowerCase().includes(kaviSearchTerm.toLowerCase());
    const kaviMatchesPosition = !kaviFilterPosition || emp.position === kaviFilterPosition;
    
    return kaviMatchesSearch && kaviMatchesPosition;
  });

  // Get unique positions for filter
  const kaviUniquePositions = [...new Set(kaviEmployees.map(emp => emp.position))];

  return (
    <div className="kavi-view-container">
      <div className="kavi-view-header">
        <h2 className="kavi-first-letter">Employee List</h2>
        <button 
          className="kavi-add-btn"
          onClick={() => navigate("/employee/add-employee")}
        >
          Add New Employee
        </button>
      </div>

      {/* Search and Filter Section */}
      <div className="kavi-search-filter">
        <div className="kavi-search-box">
          <input
            type="text"
            placeholder="Search by name, ID, or email..."
            value={kaviSearchTerm}
            onChange={(e) => setKaviSearchTerm(e.target.value)}
            className="kavi-search-input"
          />
          <span className="kavi-search-icon">🔍</span>
        </div>
        
        <select
          value={kaviFilterPosition}
          onChange={(e) => setKaviFilterPosition(e.target.value)}
          className="kavi-filter-select"
        >
          <option value="">All Positions</option>
          {kaviUniquePositions.map((position, index) => (
            <option key={index} value={position}>{position}</option>
          ))}
        </select>

        <div className="kavi-stats">
          <span>Total: {kaviFilteredEmployees.length} employees</span>
        </div>
      </div>

      {kaviLoading && (
        <div className="kavi-loading-spinner">
          <div className="kavi-spinner"></div>
          Loading employees...
        </div>
      )}
      
      {kaviError && (
        <div className="kavi-error-message">
          <p>{kaviError}</p>
          <button onClick={kaviFetchEmployees} className="kavi-retry-btn">
            Retry
          </button>
        </div>
      )}
      
      {!kaviLoading && !kaviError && kaviFilteredEmployees.length === 0 && (
        <div className="kavi-no-data">
          <p className="kavi-first-letter">No employees found.</p>
          {kaviSearchTerm || kaviFilterPosition ? (
            <p>Try adjusting your search criteria</p>
          ) : null}
          <button 
            className="kavi-add-btn"
            onClick={() => navigate("/employee/add-employee")}
          >
            Add First Employee
          </button>
        </div>
      )}

      {!kaviLoading && !kaviError && kaviFilteredEmployees.length > 0 && (
        <div className="kavi-table-wrapper">
          <div className="kavi-table-container">
            <table className="kavi-employee-table">
              <thead>
                <tr>
                  <th className="kavi-first-letter">Employee ID</th>
                  <th className="kavi-first-letter">Photo</th>
                  <th className="kavi-first-letter">Name</th>
                  <th className="kavi-first-letter">Email</th>
                  <th className="kavi-first-letter">Position</th>
                  <th className="kavi-first-letter">Age</th>
                  <th className="kavi-first-letter">Hourly Rate</th>
                  <th className="kavi-first-letter">OT Rate</th>
                  <th className="kavi-first-letter">Actions</th>
                </tr>
              </thead>
              <tbody>
                {kaviFilteredEmployees.map((emp) => (
                  <tr key={emp._id} className="kavi-table-row">
                    <td className="kavi-employee-id">{emp.Employee_ID}</td>
                    <td className="kavi-photo-cell">
                      {emp.Add_Image ? (
                        <img
                          src={kaviGetImageSrc(emp.Add_Image)}
                          alt={`${emp.firstName} ${emp.lastName}`}
                          className="kavi-employee-photo"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'flex';
                          }}
                        />
                      ) : (
                        <div className="kavi-photo-placeholder">
                          {emp.firstName?.charAt(0)}{emp.lastName?.charAt(0)}
                        </div>
                      )}
                    </td>
                    <td className="kavi-employee-name kavi-first-letter">
                      {emp.firstName} {emp.lastName}
                    </td>
                    <td className="kavi-email">{emp.email}</td>
                    <td className="kavi-position-cell">
                      <span className={`kavi-position-badge kavi-position-${emp.position?.toLowerCase().replace(' ', '-')}`}>
                        {emp.position}
                      </span>
                    </td>
                    <td className="kavi-age">{emp.age}</td>
                    <td className="kavi-hourly-rate">
                      LKR. {kaviCalculateHourlyRate(emp.basicSalary)?.toLocaleString()}/hr
                    </td>
                    <td className="kavi-ot-rate">LKR. {emp.otRate}/hr</td>
                    <td className="kavi-actions-cell">
                      <div className="kavi-action-buttons">
                        <button
                          className="kavi-id-card-btn"
                          onClick={() => kaviHandleViewIDCard(emp._id)}
                          title="View ID Card"
                        >
                          ID Card
                        </button>
                        <button
                          className="kavi-update-btn"
                          onClick={() => kaviHandleUpdate(emp._id)}
                          title="Update Employee"
                        >
                          Update
                        </button>
                        <button
                          className="kavi-delete-btn"
                          onClick={() => kaviHandleDelete(emp._id)}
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
        </div>
      )}
    </div>
  );
};

export default ViewEmployee;