import React from "react";
import {
  FaTachometerAlt,
  FaUserPlus,
  FaClipboardList,
  FaGift,
  FaEnvelope,
  FaCog,
  FaSignOutAlt,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom"; // ✅ import hook
import "./CusNavi.css";

const CusNavi = ({ onAddCustomerClick }) => {
  const navigate = useNavigate(); // ✅ create navigate function

  return (
    <div className="sidebar">
      {/* Header */}
      <div className="sidebar-header">
        <h2>CUSTOMER</h2>
        <h2>MANAGEMENT</h2>
      </div>

      {/* Navigation Menu */}
      <ul className="sidebar-menu">
        <li onClick={() => navigate("/customers")} className="active">
          <FaTachometerAlt className="icon" />
          <span>Dashboard</span>
        </li>

        <li onClick={onAddCustomerClick} style={{ cursor: "pointer" }}>
          <FaUserPlus className="icon" />
          <span>Add New Customer</span>
        </li>

      <li 
          onClick={() => navigate("/CusPurchaseHistory")} 
          style={{ cursor: "pointer" }}
        >
          <FaClipboardList className="icon" />
          <span>Purchase History</span>
        </li>

        <li>
          <FaGift className="icon" />
          <span>Loyalty & Rewards</span>
        </li>

        <li onClick={() => navigate("/CusPromotion")} style={{ cursor: "pointer" }}>
          <FaEnvelope className="icon" />
          <span>Promotions</span>
        </li>

        <li onClick={() => navigate("/Dashboard")} style={{ cursor: "pointer" }}>
          <FaCog className="icon" />
          <span>Dashboard</span>
        </li>

        <li onClick={() => navigate("/Home")} style={{ cursor: "pointer" }}>
          <FaSignOutAlt className="icon" />
          <span>Home Page</span>
        </li>
      </ul>
    </div>
  );
};

export default CusNavi;
