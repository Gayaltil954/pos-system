import React from "react";
import "./Dashboard.css";

export default function Dashboard() {
  return (
    <div className="admin-dashboard-container">
      {/* Sidebar */}
      <div className="admin-sidebar">
        <h2 className="admin-logo">☕ CafePOS</h2>
        <nav className="admin-menu">
          <a href="#" className="admin-active">🏠 Dashboard</a>
          <a href="/supplier-dashboard">📦 Suppliers</a>
          <a href="/customers">👥 Customers</a>
          <a href="/inventory">📊 Inventory</a>
          <a href="/employee">👔 Employees</a>
          <a href="#">💳 Payments</a>
          <a href="#">🔄 Transactions</a>
          <a href="/home">🍩 CafePOS</a>
        </nav>
      </div>

      {/* Main Content */}
      <div className="admin-content">
        {/* Header */}
        <header className="admin-header">
          <h1>Welcome back, Admin 👋</h1>
          <p>Here’s what’s happening in your café today</p>
        </header>

        {/* Dashboard Cards */}
        <div className="admin-cards">
          <div className="admin-card">
            <h3>💰 Today’s Sales</h3>
            <p>$2,450</p>
          </div>
          <div className="admin-card">
            <h3>📦 Inventory Items</h3>
            <p>320</p>
          </div>
          <div className="admin-card">
            <h3>👥 Customers</h3>
            <p>85</p>
          </div>
          <div className="admin-card">
            <h3>🧾 Pending Orders</h3>
            <p>12</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="admin-nav-tabs">
          <a href="#" className="admin-active">⚙️ General</a>
          <a href="#">💳 Payments</a>
          <a href="#">📱 PWA</a>
          <a href="#">🔐 Login</a>
          <a href="#">🖨 Printer</a>
          <a href="#">📐 Layout</a>
        </div>

        {/* Settings Section */}
        <div className="admin-tab-content">
          <h2>⚙️ System Configuration</h2>
          <p className="admin-section-subtitle">
            Manage license, POS options, and default behaviors for your café.
          </p>

          {/* License */}
          <div className="admin-settings-card">
            <h3>🔑 License</h3>
            <div className="admin-form-group">
              <label>Activate License</label>
              <input type="text" placeholder="Enter your purchase code..." />
              <small>
                <a href="#">How to find your purchase code?</a>
              </small>
            </div>
          </div>

          {/* POS Settings */}
          <div className="admin-settings-card">
            <h3>🖥 POS Settings</h3>
            <div className="admin-form-group admin-checkbox-group">
              <label>
                <input type="checkbox" defaultChecked /> Enable Cafe POS
              </label>
              <p>This allows the POS module functionality on the frontend.</p>
            </div>

            <div className="admin-form-group">
              <label>Inventory Type</label>
              <div className="admin-radio-group">
                <label>
                  <input
                    type="radio"
                    name="inventory"
                    value="manual"
                    defaultChecked
                  />{" "}
                  Custom/Manual Stock
                </label>
                <label>
                  <input type="radio" name="inventory" value="global" /> Global
                  Inventory
                </label>
              </div>
              <p className="admin-helper-text">
                Choose whether inventory is managed manually or globally.
              </p>
            </div>
          </div>

          {/* Orders */}
          <div className="admin-settings-card">
            <h3>📦 Orders</h3>
            <div className="admin-form-group">
              <label>Default Order Status</label>
              <select>
                <option>Completed</option>
                <option>Pending</option>
                <option>Processing</option>
              </select>
              <p className="admin-helper-text">
                This status will be assigned to new orders by default.
              </p>
            </div>

            <div className="admin-form-group">
              <label>Default Product Barcode</label>
              <select>
                <option>Product ID</option>
                <option>SKU</option>
                <option>Custom</option>
              </select>
            </div>

            <div className="admin-form-group admin-checkbox-group">
              <label>
                <input type="checkbox" defaultChecked /> Enable Order Mails
              </label>
              <p>Send email notifications automatically for every order.</p>
            </div>

            <div className="admin-form-group admin-checkbox-group">
              <label>
                <input type="checkbox" defaultChecked /> Enable Split/Multiple
                Payments
              </label>
              <p>Allow customers to pay using multiple methods.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
