import React, { useEffect, useState } from "react";
import {
  FaTachometerAlt,
  FaUserPlus,
  FaClipboardList,
  FaGift,
  FaEnvelope,
  FaCog,
  FaSignOutAlt,
  FaRobot,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import "./CusNavi.css";

const CusNavi = ({ onAddCustomerClick }) => {
  const navigate = useNavigate();
  const [botOpen, setBotOpen] = useState(false);

  useEffect(() => {
    if (botOpen && window.botpressWebChat) {
      window.botpressWebChat.sendEvent({ type: "show" });
    }
  }, [botOpen]);

  const toggleBot = () => {
    setBotOpen(!botOpen);
  };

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

        <li onClick={() => navigate("/CusPurchaseHistory")} style={{ cursor: "pointer" }}>
          <FaClipboardList className="icon" />
          <span>Purchase History</span>
        </li>

        
        <li onClick={() => navigate("/CusPromotion")} style={{ cursor: "pointer" }}>
          <FaEnvelope className="icon" />
          <span>Promotions</span>
        </li>

       <li onClick={() => navigate("/CusFullReport")} style={{ cursor: "pointer" }}>
  <FaClipboardList className="icon" />
  <span>Full Report</span>
</li>


        <li onClick={() => navigate("/Dashboard")} style={{ cursor: "pointer" }}>
          <FaCog className="icon" />
          <span>Admin Dashboard</span>
        </li>

        <li onClick={() => navigate("/Home")} style={{ cursor: "pointer" }}>
          <FaSignOutAlt className="icon" />
          <span>Home Page</span>
        </li>
      </ul>

      {/* Botpress AI Section */}
      <div className="bot-section">
        <button
          className="bot-toggle-btn"
          onClick={toggleBot}
          style={{
            display: "flex",
            alignItems: "center",
            padding: "10px",
            width: "100%",
            border: "none",
            background: "#f0f0f0",
            cursor: "pointer",
            borderRadius: "6px",
            marginTop: "auto",
          }}
        >
          <FaRobot className="icon" style={{ marginRight: "8px" }} />
          <span>AI Bot</span>
        </button>

        {botOpen && (
          <div className="bot-container" style={{ flex: 1, height: "400px", marginTop: "10px" }}>
            <iframe
              title="Botpress Chat"
              src="http://localhost:3000/assets/modules/channel-web/webchat.html?botId=your-bot-id"
              style={{ width: "100%", height: "100%", border: "none", borderRadius: "6px" }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default CusNavi;