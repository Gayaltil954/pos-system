import React from "react";
import { useNavigate } from "react-router-dom";
import "./NavigationM.css";

const NavigationM = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    // Clear saved user data
    localStorage.removeItem("user");

    // Redirect to login
    navigate("/");
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-icon">🏠 Home</div>
      <div className="sidebar-icon">👤 Customers</div>
      <div className="sidebar-icon">🍽️ Tables</div>
      <div className="sidebar-icon" onClick={() => navigate("/orders")}>📦 Orders</div>
      <div className="sidebar-icon">📊 Statistics</div>
      <div className="sidebar-icon">⚙️ Settings</div>
      <div className="sidebar-icon" onClick={handleLogout}>🔓 Logout</div>
    </aside>
  );
};

export default NavigationM;
