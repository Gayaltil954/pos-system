// frontend/src/Components/EmployeeManagement/Sidebar/DashboardLayout.jsx
import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar.jsx";
import "./DashboardLayout.css";

function DashboardLayout() {
  return (
    <div className="DashboardLayout-container">
      <Sidebar />
      <main className="DashboardLayout-content">
        <Outlet />
      </main>
    </div>
  );
}

export default DashboardLayout;
