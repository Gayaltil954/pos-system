// frontend/src/Components/EmployeeManagement/Sidebar/DashbordHome.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Clock, DollarSign, TrendingUp } from 'lucide-react';
import './DashbordHome.css';

const BASE = "http://localhost:5000";

const DashboardHome = () => {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    presentToday: 0,
    totalOvertimePay: 0,
    monthlyOvertime: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch employees
      const empResponse = await axios.get(`${BASE}/employee`);
      const employees = empResponse.data.employees || [];
      
      // Fetch today's attendance
      const today = new Date();
      const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      
      const attendanceResponse = await axios.get(
        `${BASE}/employee/attendance/records`
      );
      const allAttendance = attendanceResponse.data.attendance || [];
      
      // Filter today's attendance
      const todayAttendance = allAttendance.filter(att => {
        const attDate = new Date(att.date);
        return attDate >= todayStart && att.checkIn;
      });

      // Calculate current month overtime and pay
      const currentMonth = today.getMonth() + 1;
      const currentYear = today.getFullYear();
      
      // Calculate total overtime pay for current month
      let totalOvertimePay = 0;
      let totalOvertimeHours = 0;

      allAttendance.forEach(att => {
        const attDate = new Date(att.date);
        if (attDate.getMonth() + 1 === currentMonth && 
            attDate.getFullYear() === currentYear &&
            att.overtimeHours > 0) {
          
          const employee = employees.find(emp => emp._id === att.employeeId?._id);
          if (employee) {
            const overtimePay = att.overtimeHours * (employee.otRate || 0);
            totalOvertimePay += overtimePay;
            totalOvertimeHours += att.overtimeHours;
          }
        }
      });

      setStats({
        totalEmployees: employees.length,
        presentToday: todayAttendance.length,
        totalOvertimePay,
        monthlyOvertime: parseFloat(totalOvertimeHours.toFixed(1))
      });

      // Get recent activity (last 5 attendance records)
      const sortedActivity = [...allAttendance]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);
      
      setRecentActivity(sortedActivity);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ icon: Icon, title, value, color }) => (
    <div className="stat-card" style={{ borderLeftColor: color }}>
      <div className="stat-icon" style={{ backgroundColor: color }}>
        <Icon size={24} color="white" />
      </div>
      <div className="stat-content">
        <h3>{value}</h3>
        <p>{title}</p>
      </div>
    </div>
  );

  const formatTime = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return <div className="dashboard-loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard-home">
      <div className="dashboard-header">
        <h1>Employee Dashboard</h1>
        <p>Welcome to Cafe Management System</p>
        <p className="dashboard-subtitle">
          Current Month: {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </p>
      </div>

      <div className="stats-grid">
        <StatCard
          icon={Users}
          title="Total Employees"
          value={stats.totalEmployees}
          color="#007bff"
        />
        <StatCard
          icon={Clock}
          title="Present Today"
          value={stats.presentToday}
          color="#28a745"
        />
        <StatCard
          icon={DollarSign}
          title="Overtime Pay"
          value={`LKR ${stats.totalOvertimePay.toLocaleString()}`}
          color="#ffc107"
        />
        <StatCard
          icon={TrendingUp}
          title="Monthly Overtime"
          value={`${stats.monthlyOvertime} hrs`}
          color="#dc3545"
        />
      </div>

      <div className="dashboard-content">
        <div className="recent-activity">
          <h3>Recent Activity</h3>
          {recentActivity.length === 0 ? (
            <div className="no-activity">
              <p>No recent activity</p>
            </div>
          ) : (
            <div className="activity-list">
              {recentActivity.map((activity, index) => (
                <div key={index} className="activity-item">
                  <div className="activity-icon">
                    {activity.checkOut ? '🔄' : '✅'}
                  </div>
                  <div className="activity-details">
                    <div className="activity-main">
                      <span className="employee-name">
                        {activity.employeeId?.firstName} {activity.employeeId?.lastName}
                      </span>
                      <span className="activity-type">
                        {activity.checkOut ? 'checked out' : 'checked in'}
                      </span>
                    </div>
                    <div className="activity-meta">
                      <span className="activity-time">
                        {formatTime(activity.checkOut || activity.checkIn)}
                      </span>
                      <span className="activity-date">
                        {formatDate(activity.date)}
                      </span>
                      {activity.overtimeHours > 0 && (
                        <span className="overtime-badge">
                          +{activity.overtimeHours}h OT
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="quick-actions">
          <h3>Quick Actions</h3>
          <div className="action-buttons">
            <button 
              className="action-btn primary"
              onClick={() => window.location.href = '/employee/add-employee'}
            >
              Add New Employee
            </button>
            <button 
              className="action-btn secondary"
              onClick={() => window.location.href = '/employee/qr-scanner'}
            >
              Scan Attendance
            </button>
            <button 
              className="action-btn success"
              onClick={() => window.location.href = '/employee/salary'}
            >
              Calculate Salary
            </button>
            <button 
              className="action-btn info"
              onClick={() => window.location.href = '/employee/reports'}
            >
              View Reports
            </button>
          </div>
          
          <div className="dashboard-tips">
            <h4>Quick Tips</h4>
            <ul>
              <li>• Use QR scanner for quick attendance tracking</li>
              <li>• Calculate salaries at the end of each month</li>
              <li>• Check reports for overtime analysis</li>
              <li>• Update employee information regularly</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;