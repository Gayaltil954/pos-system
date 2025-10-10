import React from "react";

import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  UserPlus,
  Users,
  CheckSquare,
  Wallet,
  BarChart2,
  User // <-- added for Account
} from "lucide-react";

import "./Sidebar.css";

const Sidebar = () => {
  return (
    <div className="sidebar">
      <div className="sidebar-header">Owner Panel</div>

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

        <NavLink to="/employee/attendance-status" className="sidebar-link">
          <CheckSquare size={20} />
          <span>Attendance Status</span>
        </NavLink>

        <NavLink to="/employee/salary" className="sidebar-link">
          <Wallet size={20} />
          <span>Salary</span>
        </NavLink>

        <NavLink to="/employee/reports" className="sidebar-link">
          <BarChart2 size={20} />
          <span>Reports</span>
        </NavLink>

        {/* Account Link with proper icon */}
        <NavLink to="/acc" className="sidebar-link Account">
          <User size={20} />
          <span>Account</span>
        </NavLink>
      </nav>
    </div>
  );
};

export default Sidebar;
