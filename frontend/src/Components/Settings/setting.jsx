import React, { useState } from "react";
import "./setting.css";
import { Moon, Sun, Bell, User, Shield, Database, Save } from "lucide-react";

const Setting = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [language, setLanguage] = useState("English");

  const handleSave = () => {
    alert("Settings saved successfully!");
  };

  return (
    <div className={`settings-container ${darkMode ? "dark" : ""}`}>
      <div className="settings-header">
        <h2>System Settings</h2>
        <p>Manage your POS preferences and configurations</p>
      </div>

      <div className="settings-sections">
        {/* Appearance */}
        <div className="settings-card">
          <div className="settings-card-header">
            <Moon size={20} />
            <h3>Appearance</h3>
          </div>
          <div className="settings-option">
            <span>Dark Mode</span>
            <label className="switch">
              <input
                type="checkbox"
                checked={darkMode}
                onChange={() => setDarkMode(!darkMode)}
              />
              <span className="slider round"></span>
            </label>
          </div>
        </div>

        {/* Notifications */}
        <div className="settings-card">
          <div className="settings-card-header">
            <Bell size={20} />
            <h3>Notifications</h3>
          </div>
          <div className="settings-option">
            <span>Enable Alerts</span>
            <label className="switch">
              <input
                type="checkbox"
                checked={notifications}
                onChange={() => setNotifications(!notifications)}
              />
              <span className="slider round"></span>
            </label>
          </div>
        </div>

        {/* Language */}
        <div className="settings-card">
          <div className="settings-card-header">
            <User size={20} />
            <h3>Language</h3>
          </div>
          <div className="settings-option">
            <span>Preferred Language</span>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option>English</option>
              <option>Spanish</option>
              <option>Tamil</option>
              <option>French</option>
            </select>
          </div>
        </div>

        {/* Security */}
        <div className="settings-card">
          <div className="settings-card-header">
            <Shield size={20} />
            <h3>Security</h3>
          </div>
          <div className="settings-option">
            <button className="btn btn-secondary">Change Password</button>
            <button className="btn btn-secondary">Two-Factor Auth</button>
          </div>
        </div>

        {/* Database Backup */}
        <div className="settings-card">
          <div className="settings-card-header">
            <Database size={20} />
            <h3>Database</h3>
          </div>
          <div className="settings-option">
            <button className="btn btn-primary">Backup Now</button>
            <button className="btn btn-outline">Restore</button>
          </div>
        </div>
      </div>

      <div className="settings-footer">
        <button className="btn btn-save" onClick={handleSave}>
          <Save size={18} />
          Save Changes
        </button>
      </div>
    </div>
  );
};

export default Setting;
