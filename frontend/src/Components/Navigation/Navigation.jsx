import React from "react";
import {
  FaTachometerAlt,
  FaUserPlus,
  FaUsers,
  FaClipboardList,
  FaCog,
  FaSignOutAlt,
  FaAddressBook,
} from "react-icons/fa";
import "./Navigation.css";

const Sidebar = () => {
  return (
    <div className="sidebar">
      {/* Header */}
      <div className="sidebar-header">
        <h2>SUPPLIER</h2>
        <h2>MANAGEMENT</h2>
      </div>

      {/* Navigation Menu */}
      <ul className="sidebar-menu">
        <li className="active">
          <FaTachometerAlt className="icon" />
          <span>Dashboard</span>
        </li>
        <li>
          <FaUserPlus className="icon" />
          <span>Add New Supplier</span>
        </li>
        <li>
          <FaUsers className="icon" />
          <span>View Suppliers</span>
        </li>
        <li>
          <FaClipboardList className="icon" />
          <span>Supplier Orders</span>
        </li>
        <li>
          <FaCog className="icon" />
          <span>Settings</span>
        </li>
        <li>
          <FaAddressBook className="icon" />
          <span>Supplier Contacts</span>
        </li>
        <li>
          <FaSignOutAlt className="icon" />
          <span>Logout</span>
        </li>
        
      </ul>
    </div>
  );
};

export default Sidebar;
