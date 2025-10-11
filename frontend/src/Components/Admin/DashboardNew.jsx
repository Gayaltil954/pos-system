import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import "./Dashboard.css";

export default function Dashboard() {
  const [stats, setStats] = useState({
    todaysSales: 0,
    inventoryItems: 0,
    customers: 0,
    pendingOrders: 0,
    employees: 0,
    suppliers: 0,
    tables: { total: 0, available: 0, occupied: 0 },
  });
  
  const [loading, setLoading] = useState(true);
  const [salesData, setSalesData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [
        inventoryRes,
        customersRes,
        employeesRes,
        suppliersRes,
        tablesRes,
        ordersRes,
        billingRes,
      ] = await Promise.all([
        axios.get("http://localhost:5000/inventory").catch(() => ({ data: [] })),
        axios.get("http://localhost:5000/customers").catch(() => ({ data: [] })),
        axios.get("http://localhost:5000/employee").catch(() => ({ data: [] })),
        axios.get("http://localhost:5000/suppliers").catch(() => ({ data: [] })),
        axios.get("http://localhost:5000/tables").catch(() => ({ data: [] })),
        axios.get("http://localhost:5000/hold-orders").catch(() => ({ data: [] })),
        axios.get("http://localhost:5000/billing").catch(() => ({ data: [] })),
      ]);

      const inventory = inventoryRes.data;
      const categoryMap = {};
      inventory.forEach((item) => {
        const cat = item.category || "Other";
        categoryMap[cat] = (categoryMap[cat] || 0) + 1;
      });
      const categoryChartData = Object.keys(categoryMap).map((key) => ({
        name: key,
        value: categoryMap[key],
      }));

      const billings = billingRes.data;
      const last7Days = getLast7Days();
      const salesByDay = last7Days.map((day) => {
        const dayTotal = billings
          .filter((bill) => {
            const billDate = new Date(bill.date).toLocaleDateString();
            return billDate === day;
          })
          .reduce((sum, bill) => sum + (bill.totalAmount || 0), 0);
        const parts = day.split('/');
        return {
          date: parts[0] + '/' + parts[1],
          sales: dayTotal,
        };
      });

      const today = new Date().toLocaleDateString();
      const todaysSales = billings
        .filter((bill) => new Date(bill.date).toLocaleDateString() === today)
        .reduce((sum, bill) => sum + (bill.totalAmount || 0), 0);

      const tables = tablesRes.data;
      const tableStats = {
        total: tables.length,
        available: tables.filter((t) => t.status === "available").length,
        occupied: tables.filter((t) => t.status === "occupied").length,
      };

      const recentOrdersData = ordersRes.data.slice(0, 5);

      setStats({
        todaysSales: todaysSales.toFixed(2),
        inventoryItems: inventory.length,
        customers: customersRes.data.length,
        pendingOrders: ordersRes.data.length,
        employees: employeesRes.data.length,
        suppliers: suppliersRes.data.length,
        tables: tableStats,
      });

      setSalesData(salesByDay);
      setCategoryData(categoryChartData);
      setRecentOrders(recentOrdersData);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setLoading(false);
    }
  };

  const getLast7Days = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      days.push(date.toLocaleDateString());
    }
    return days;
  };

  const COLORS = ["#6E77EE", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899"];

  if (loading) {
    return (
      <div className="admin-dashboard-container">
        <div className="dashboard-loading">
          <div className="spinner"></div>
          <p>Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard-container">
      <div className="admin-sidebar">
        <h2 className="admin-logo">☕ CafePOS</h2>
        <nav className="admin-menu">
          <a href="/dashboard" className="admin-active">🏠 Dashboard</a>
          <a href="/supplier-dashboard">📦 Suppliers</a>
          <a href="/customers">👥 Customers</a>
          <a href="/inventory">📊 Inventory</a>
          <a href="/employee">👔 Employees</a>
          <a href="/tables">🍽️ Tables</a>
          <a href="/hold-orders">🔄 Hold Orders</a>
          <a href="/home">🍩 CafePOS</a>
        </nav>
      </div>

      <div className="admin-content">
        <header className="admin-header">
          <div>
            <h1>Welcome back, Admin 👋</h1>
            <p>Real-time dashboard - Auto-refresh every 30 seconds</p>
          </div>
          <button className="refresh-btn-header" onClick={fetchDashboardData}>
            🔄 Refresh Now
          </button>
        </header>

        <div className="admin-cards">
          <div className="admin-card card-sales">
            <div className="card-icon">💰</div>
            <div className="card-content">
              <h3>Today's Sales</h3>
              <p className="card-value">${stats.todaysSales}</p>
              <span className="card-trend positive">● Live</span>
            </div>
          </div>
          
          <div className="admin-card card-inventory">
            <div className="card-icon">📦</div>
            <div className="card-content">
              <h3>Inventory Items</h3>
              <p className="card-value">{stats.inventoryItems}</p>
              <span className="card-trend">In Stock</span>
            </div>
          </div>
          
          <div className="admin-card card-customers">
            <div className="card-icon">👥</div>
            <div className="card-content">
              <h3>Customers</h3>
              <p className="card-value">{stats.customers}</p>
              <span className="card-trend positive">Active</span>
            </div>
          </div>
          
          <div className="admin-card card-orders">
            <div className="card-icon">🧾</div>
            <div className="card-content">
              <h3>Hold Orders</h3>
              <p className="card-value">{stats.pendingOrders}</p>
              <span className="card-trend">Pending</span>
            </div>
          </div>

          <div className="admin-card card-employees">
            <div className="card-icon">👔</div>
            <div className="card-content">
              <h3>Employees</h3>
              <p className="card-value">{stats.employees}</p>
              <span className="card-trend">Working</span>
            </div>
          </div>

          <div className="admin-card card-suppliers">
            <div className="card-icon">🚚</div>
            <div className="card-content">
              <h3>Suppliers</h3>
              <p className="card-value">{stats.suppliers}</p>
              <span className="card-trend">Active</span>
            </div>
          </div>

          <div className="admin-card card-tables">
            <div className="card-icon">🍽️</div>
            <div className="card-content">
              <h3>Tables</h3>
              <p className="card-value">{stats.tables.available}/{stats.tables.total}</p>
              <span className="card-trend positive">Available</span>
            </div>
          </div>

          <div className="admin-card card-revenue">
            <div className="card-icon">📈</div>
            <div className="card-content">
              <h3>Est. Monthly</h3>
              <p className="card-value">${(parseFloat(stats.todaysSales) * 30).toFixed(0)}</p>
              <span className="card-trend">Revenue</span>
            </div>
          </div>
        </div>

        <div className="charts-section">
          <div className="chart-container chart-large">
            <h3 className="chart-title">📈 Sales Trend (Last 7 Days)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={salesData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6E77EE" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#6E77EE" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                <XAxis dataKey="date" stroke="#666" />
                <YAxis stroke="#666" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    border: '1px solid #ccc',
                    borderRadius: '8px'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#6E77EE"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorSales)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-container chart-medium">
            <h3 className="chart-title">🎯 Inventory by Category</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) =>
                    `${name}: ${(percent * 100).toFixed(0)}%`
                  }
                  outerRadius={90}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-container chart-medium">
            <h3 className="chart-title">📊 Daily Sales Bar Chart</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                <XAxis dataKey="date" stroke="#666" />
                <YAxis stroke="#666" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    border: '1px solid #ccc',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="sales" fill="#6E77EE" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="recent-orders-section">
          <h3 className="section-title">🧾 Recent Hold Orders</h3>
          <div className="orders-table-container">
            {recentOrders.length > 0 ? (
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Table</th>
                    <th>Items</th>
                    <th>Cashier</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order._id}>
                      <td><strong>#{order._id.slice(-6)}</strong></td>
                      <td>{new Date(order.date).toLocaleDateString()}</td>
                      <td>
                        <span className="order-type-badge">{order.orderType || 'N/A'}</span>
                      </td>
                      <td>{order.tableNumber || "N/A"}</td>
                      <td><span className="badge-items">{order.items?.length || 0}</span></td>
                      <td>{order.cashierId || 'N/A'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="no-data">No recent orders found</p>
            )}
          </div>
        </div>

        <div className="quick-stats">
          <div className="stat-item">
            <span className="stat-label">Avg Order Value</span>
            <span className="stat-value">${stats.pendingOrders > 0 ? (stats.todaysSales / stats.pendingOrders).toFixed(2) : '0.00'}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Table Occupancy</span>
            <span className="stat-value">{stats.tables.total > 0 ? Math.round((stats.tables.occupied / stats.tables.total) * 100) : 0}%</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Status</span>
            <span className="stat-value status-live">● Live</span>
          </div>
        </div>
      </div>
    </div>
  );
}
