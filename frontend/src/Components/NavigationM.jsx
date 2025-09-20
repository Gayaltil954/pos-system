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

  const menuItems = [
    { icon: "🏠", label: "Home", path: "/home" },
    { icon: "👤", label: "Customers", path: "/customers" },
    { icon: "🍽️", label: "Tables", path: "/tables" },
    { icon: "📦", label: "Orders", path: "/orders" },
    { icon: "🧾", label: "Statistics", path: "/statistics" },
    { icon: "⚙️", label: "Settings", path: "/settings" },
    { icon: "📊", label: "Admin Dashboard", path: "/dashboard" },
  ];

  return (
    <aside className="NavigationM-sidebar">
      <div className="NavigationM-logo">☕ CafePOS</div>

      <nav className="NavigationM-menu">
        {menuItems.map((item, index) => (
          <div
            key={index}
            className={`NavigationM-item ${
              location.pathname === item.path ? "NavigationM-active" : ""
            }`}
            onClick={() => navigate(item.path)}
          >
            <span className="NavigationM-icon">{item.icon}</span>
            <span className="NavigationM-label">{item.label}</span>
          </div>
        ))}

        <div className="NavigationM-item NavigationM-logout" onClick={handleLogout}>
          <span className="NavigationM-icon">🔓</span>
          <span className="NavigationM-label">Logout</span>
        </div>
      </nav>
    </aside>
  );
};

export default NavigationM;
