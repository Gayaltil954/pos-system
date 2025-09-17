import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./NavigationM.css";

const NavigationM = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  // Sidebar items list
  const menuItems = [
    { icon: "🏠", label: "Home", path: "/home" },
    { icon: "👤", label: "Customers", path: "/customers" },
    { icon: "🍽️", label: "Tables", path: "/tables" },
    { icon: "📦", label: "Orders", path: "/orders" },
    { icon: "🧾", label: "Statistics", path: "/statistics" },
    { icon: "⚙️", label: "Settings", path: "/settings" },
    { icon: "📊", label: "Admin Dashboard", path: "/admin" },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">☕ CafePOS</div>

      <nav className="sidebar-menu">
        {menuItems.map((item, index) => (
          <div
            key={index}
            className={`sidebar-item ${
              location.pathname === item.path ? "active" : ""
            }`}
            onClick={() => navigate(item.path)}
          >
            <span className="sidebar-icon">{item.icon}</span>
            <span className="sidebar-label">{item.label}</span>
          </div>
        ))}

        <div className="sidebar-item logout" onClick={handleLogout}>
          <span className="sidebar-icon">🔓</span>
          <span className="sidebar-label">Logout</span>
        </div>
      </nav>
    </aside>
  );
};

export default NavigationM;
