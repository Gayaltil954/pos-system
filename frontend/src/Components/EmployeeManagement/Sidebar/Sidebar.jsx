import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  UserPlus,
  Users,
  Wallet,
  BarChart2,
  ArrowLeft,
  QrCode,
  Clock,
  IdCard
} from "lucide-react";
import "./Sidebar.css";

const Sidebar = () => {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h3>Cafe Management</h3>
        <p>Owner Panel</p>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/employee" end className="sidebar-link">
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/employee/add-employee" className="sidebar-link">
          <UserPlus size={20} />
          <span>Add Employee</span>
        </NavLink>

        <NavLink to="/employee/viewemployee" className="sidebar-link">
          <Users size={20} />
          <span>View Employees</span>
        </NavLink>

        <NavLink to="/employee/qr-scanner" className="sidebar-link">
          <QrCode size={20} />
          <span>QR Scanner</span>
        </NavLink>

        <NavLink to="/employee/attendance-records" className="sidebar-link">
          <Clock size={20} />
          <span>Attendance</span>
        </NavLink>

        <NavLink to="/employee/salary" className="sidebar-link">
          <Wallet size={20} />
          <span>Salary</span>
        </NavLink>

        <NavLink to="/employee/reports" className="sidebar-link">
          <BarChart2 size={20} />
          <span>Reports</span>
        </NavLink>

        <NavLink to="/employee/account" className="sidebar-link">
          <ArrowLeft size={20} />
          <span>Back</span>
        </NavLink>
      </nav>
    </div>
  );
};

export default Sidebar;