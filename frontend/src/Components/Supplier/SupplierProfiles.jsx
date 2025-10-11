// src/Components/Supplier/SupplierProfiles.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./SupplierProfiles.css";

function SupplierProfiles() {
  const [suppliers, setSuppliers] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("http://localhost:5000/suppliers")
      .then((res) => setSuppliers(res.data.suppliers || []))
      .catch((err) => console.error(err));
  }, []);

  const getStatusClass = (status) => {
    switch (status?.toLowerCase()) {
      case "active": return "status-green";
      case "inactive": return "status-red";
      case "pending": return "status-yellow";
      default: return "status-gray";
    }
  };

  return (
    <div className="light-profiles-container">
      <header className="light-profiles-header">
        <h1>Supplier Profiles</h1>
        <button onClick={() => navigate("/supplier-dashboard")}>← Dashboard</button>
      </header>

      <div className="light-profiles-grid">
        {suppliers.map((s) => (
          <div className="light-profile-card" key={s._id}>
            <div className={`status-badge ${getStatusClass(s.status)}`}>
              {s.status || "N/A"}
            </div>
            <h2 className="supplier-name">{s.supplierName}</h2>
            <div className="supplier-info">
              <p><strong>Contact:</strong> {s.contactPerson || "N/A"}</p>
              <p><strong>Email:</strong> {s.email || "N/A"}</p>
              <p><strong>Phone:</strong> {s.phoneNumber || "N/A"}</p>
              <p><strong>Balance:</strong> ${(s.accountBalance ?? 0).toFixed(2)}</p>
            </div>
            <button className="view-details-btn" onClick={() => navigate(`/supplier-profiles/${s._id}`)}>
              View Details
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default SupplierProfiles;