import React from "react";
import "./Dashboard.css";

export default function Dashboard() {
  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <div className="sidebar">
        <h2 className="logo">☕ CafePOS</h2>
        <nav className="menu">
          <a href="#" className="admin-active">🏠 Dashboard</a>
          <a href="#">📦 Suppliers</a>
          <a href="#">👥 Customers</a>
          <a href="#">📊 Inventory</a>
          <a href="#">👔 Employees</a>
          <a href="#">💳 Payments</a>
          <a href="#">🔄 Transactions</a>
          <a href="#">🧾 Invoices</a>
        </nav>
      </div>

      {/* Main Content */}
      <div className="content">
        {/* Header */}
        <header className="header">
          <h1>Welcome back, Admin 👋</h1>
          <p>Here’s what’s happening in your café today</p>
        </header>

        {/* Dashboard Cards */}
        <div className="cards">
          <div className="card">
            <h3>💰 Today’s Sales</h3>
            <p>$2,450</p>
          </div>
          <div className="card">
            <h3>📦 Inventory Items</h3>
            <p>320</p>
          </div>
          <div className="card">
            <h3>👥 Customers</h3>
            <p>85</p>
          </div>
          <div className="card">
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
        <div className="tab-content">
          <h2>⚙️ System Configuration</h2>
          <p className="section-subtitle">
            Manage license, POS options, and default behaviors for your café.
          </p>

          {/* License */}
          <div className="settings-card">
            <h3>🔑 License</h3>
            <div className="form-group">
              <label>Activate License</label>
              <input type="text" placeholder="Enter your purchase code..." />
              <small>
                <a href="#">How to find your purchase code?</a>
              </small>
            </div>
          </div>

          {/* POS Settings */}
          <div className="settings-card">
            <h3>🖥 POS Settings</h3>
            <div className="form-group checkbox-group">
              <label>
                <input type="checkbox" defaultChecked /> Enable Cafe POS
              </label>
              <p>This allows the POS module functionality on the frontend.</p>
            </div>

            <div className="form-group">
              <label>Inventory Type</label>
              <div className="radio-group">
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
              <p className="helper-text">
                Choose whether inventory is managed manually or globally.
              </p>
            </div>
          </div>

          {/* Orders */}
          <div className="settings-card">
            <h3>📦 Orders</h3>
            <div className="form-group">
              <label>Default Order Status</label>
              <select>
                <option>Completed</option>
                <option>Pending</option>
                <option>Processing</option>
              </select>
              <p className="helper-text">
                This status will be assigned to new orders by default.
              </p>
            </div>

            <div className="form-group">
              <label>Default Product Barcode</label>
              <select>
                <option>Product ID</option>
                <option>SKU</option>
                <option>Custom</option>
              </select>
            </div>

            <div className="form-group checkbox-group">
              <label>
                <input type="checkbox" defaultChecked /> Enable Order Mails
              </label>
              <p>Send email notifications automatically for every order.</p>
            </div>

            <div className="form-group checkbox-group">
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
