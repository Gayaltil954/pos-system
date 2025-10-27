import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer
} from "recharts";
import "./Statistics.css";

const Statistics = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeRange, setTimeRange] = useState("today"); // today, week, month, year
  const [lastUpdated, setLastUpdated] = useState(null);

  // Data states
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalProducts: 0,
    avgOrderValue: 0,
    topSellingItems: [],
    revenueByDay: [],
    ordersByType: [],
    customerGrowth: [],
    inventoryValue: 0,
    lowStockItems: 0,
    employeeCount: 0,
    supplierCount: 0,
    tableOccupancy: 0,
    salesTrend: [],
    categoryDistribution: [],
  });

  useEffect(() => {
    fetchStatistics();
    const interval = setInterval(fetchStatistics, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, [timeRange]);

  const fetchStatistics = async () => {
    setLoading(true);
    try {
      // Fetch all data in parallel
      const [
        billingRes,
        customersRes,
        inventoryRes,
        employeeRes,
        supplierRes,
        tablesRes
      ] = await Promise.all([
        axios.get("http://localhost:5000/billing"),
        axios.get("http://localhost:5000/customers"),
        axios.get("http://localhost:5000/inventory"),
        axios.get("http://localhost:5000/employee"),
        axios.get("http://localhost:5000/suppliers"),
        axios.get("http://localhost:5000/tables")
      ]);

      const bills = billingRes.data.bills || billingRes.data || [];
      const customers = customersRes.data.customers || customersRes.data || [];
      const inventory = inventoryRes.data || [];
      const employees = employeeRes.data.employees || employeeRes.data || [];
      const suppliers = supplierRes.data.suppliers || supplierRes.data || [];
      const tables = tablesRes.data || [];

      // Filter bills by time range
      const filteredBills = filterByTimeRange(bills);

      // Calculate statistics
      const totalRevenue = filteredBills.reduce((sum, bill) => sum + (bill.totalAmount || 0), 0);
      const totalOrders = filteredBills.length;
      const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

      // Top selling items
      const itemCounts = {};
      filteredBills.forEach(bill => {
        bill.items?.forEach(item => {
          const name = item.itemName || item.name;
          if (name) {
            itemCounts[name] = (itemCounts[name] || 0) + (item.quantity || 1);
          }
        });
      });

      const topSellingItems = Object.entries(itemCounts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      // Revenue by day (last 7 days)
      const revenueByDay = generateRevenueByDay(bills);

      // Orders by type
      const ordersByType = [
        {
          name: "Dine-In",
          value: filteredBills.filter(b => b.orderType === "Dine-In").length,
          color: "#667eea"
        },
        {
          name: "Takeaway",
          value: filteredBills.filter(b => b.orderType === "Takeaway").length,
          color: "#764ba2"
        }
      ];

      // Customer growth (last 7 days)
      const customerGrowth = generateCustomerGrowth(customers);

      // Inventory stats
      const inventoryValue = inventory.reduce((sum, item) => 
        sum + (item.price * item.quantity), 0
      );
      const lowStockItems = inventory.filter(item => item.quantity < 10).length;

      // Category distribution
      const categoryMap = {};
      inventory.forEach(item => {
        const cat = item.category || "Other";
        categoryMap[cat] = (categoryMap[cat] || 0) + 1;
      });

      const categoryDistribution = Object.entries(categoryMap)
        .map(([name, value]) => ({ name, value }));

      // Sales trend (hourly for today)
      const salesTrend = generateSalesTrend(bills);

      // Table occupancy
      const occupiedTables = tables.filter(t => t.status === "occupied").length;
      const tableOccupancy = tables.length > 0 
        ? ((occupiedTables / tables.length) * 100).toFixed(0) 
        : 0;

      setStats({
        totalRevenue,
        totalOrders,
        totalCustomers: customers.length,
        totalProducts: inventory.length,
        avgOrderValue,
        topSellingItems,
        revenueByDay,
        ordersByType,
        customerGrowth,
        inventoryValue,
        lowStockItems,
        employeeCount: employees.length,
        supplierCount: suppliers.length,
        tableOccupancy,
        salesTrend,
        categoryDistribution,
      });

      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      console.error("Error fetching statistics:", err);
      setError("Failed to load statistics. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const filterByTimeRange = (bills) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    return bills.filter(bill => {
      const billDate = new Date(bill.date);
      
      switch (timeRange) {
        case "today":
          return billDate >= today;
        case "week":
          const weekAgo = new Date(today);
          weekAgo.setDate(weekAgo.getDate() - 7);
          return billDate >= weekAgo;
        case "month":
          const monthAgo = new Date(today);
          monthAgo.setMonth(monthAgo.getMonth() - 1);
          return billDate >= monthAgo;
        case "year":
          const yearAgo = new Date(today);
          yearAgo.setFullYear(yearAgo.getFullYear() - 1);
          return billDate >= yearAgo;
        default:
          return true;
      }
    });
  };

  const generateRevenueByDay = (bills) => {
    const last7Days = [];
    const now = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      
      const dayRevenue = bills
        .filter(bill => {
          const billDate = new Date(bill.date);
          return billDate.toDateString() === date.toDateString();
        })
        .reduce((sum, bill) => sum + (bill.totalAmount || 0), 0);
      
      last7Days.push({ date: dateStr, revenue: dayRevenue });
    }
    
    return last7Days;
  };

  const generateCustomerGrowth = (customers) => {
    const last7Days = [];
    const now = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      
      const count = customers.filter(c => {
        const createdDate = new Date(c.createdAt || c.date);
        return createdDate <= date;
      }).length;
      
      last7Days.push({ date: dateStr, customers: count });
    }
    
    return last7Days;
  };

  const generateSalesTrend = (bills) => {
    const hours = Array.from({ length: 24 }, (_, i) => i);
    const today = new Date().toDateString();
    
    return hours.map(hour => {
      const sales = bills
        .filter(bill => {
          const billDate = new Date(bill.date);
          return billDate.toDateString() === today && billDate.getHours() === hour;
        })
        .reduce((sum, bill) => sum + (bill.totalAmount || 0), 0);
      
      return {
        hour: `${hour}:00`,
        sales: sales
      };
    }).filter(item => item.sales > 0 || new Date().getHours() >= parseInt(item.hour));
  };

  const COLORS = ['#667eea', '#764ba2', '#f6c90e', '#e27d60', '#85dcb0', '#41b3a3'];

  if (loading && !stats.totalRevenue) {
    return (
      <div className="statistics-page">
        <div className="statistics-loading">
          <div className="spinner"></div>
          <p>Loading statistics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="statistics-page">
      {/* Header */}
      <div className="statistics-header">
        <div className="header-left">
          <h1>📊 Business Statistics</h1>
          <p className="header-subtitle">
            Real-time analytics and insights for your business
          </p>
        </div>
        <div className="header-right">
          <div className="time-range-selector">
            <button
              className={timeRange === "today" ? "active" : ""}
              onClick={() => setTimeRange("today")}
            >
              Today
            </button>
            <button
              className={timeRange === "week" ? "active" : ""}
              onClick={() => setTimeRange("week")}
            >
              Week
            </button>
            <button
              className={timeRange === "month" ? "active" : ""}
              onClick={() => setTimeRange("month")}
            >
              Month
            </button>
            <button
              className={timeRange === "year" ? "active" : ""}
              onClick={() => setTimeRange("year")}
            >
              Year
            </button>
          </div>
          <button className="refresh-btn" onClick={fetchStatistics}>
            🔄 Refresh
          </button>
          {lastUpdated && (
            <span className="last-updated">
              Updated: {lastUpdated.toLocaleTimeString()}
            </span>
          )}
        </div>
      </div>

      {error && (
        <div className="error-banner">
          <span>⚠️ {error}</span>
          <button onClick={fetchStatistics}>Retry</button>
        </div>
      )}

      {/* Key Metrics Cards */}
      <div className="metrics-grid">
        <div className="metric-card revenue">
          <div className="metric-icon">💰</div>
          <div className="metric-content">
            <h3>${stats.totalRevenue.toFixed(2)}</h3>
            <p>Total Revenue</p>
          </div>
        </div>

        <div className="metric-card orders">
          <div className="metric-icon">🧾</div>
          <div className="metric-content">
            <h3>{stats.totalOrders}</h3>
            <p>Total Orders</p>
          </div>
        </div>

        <div className="metric-card customers">
          <div className="metric-icon">👥</div>
          <div className="metric-content">
            <h3>{stats.totalCustomers}</h3>
            <p>Total Customers</p>
          </div>
        </div>

        <div className="metric-card avg-order">
          <div className="metric-icon">📈</div>
          <div className="metric-content">
            <h3>${stats.avgOrderValue.toFixed(2)}</h3>
            <p>Avg Order Value</p>
          </div>
        </div>

        <div className="metric-card products">
          <div className="metric-icon">📦</div>
          <div className="metric-content">
            <h3>{stats.totalProducts}</h3>
            <p>Total Products</p>
          </div>
        </div>

        <div className="metric-card inventory">
          <div className="metric-icon">💎</div>
          <div className="metric-content">
            <h3>${stats.inventoryValue.toFixed(2)}</h3>
            <p>Inventory Value</p>
          </div>
        </div>

        <div className="metric-card employees">
          <div className="metric-icon">👔</div>
          <div className="metric-content">
            <h3>{stats.employeeCount}</h3>
            <p>Employees</p>
          </div>
        </div>

        <div className="metric-card tables">
          <div className="metric-icon">🍽️</div>
          <div className="metric-content">
            <h3>{stats.tableOccupancy}%</h3>
            <p>Table Occupancy</p>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-section">
        {/* Revenue Trend */}
        <div className="chart-card full-width">
          <h3>📈 Revenue Trend (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={stats.revenueByDay}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#667eea" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#667eea" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Area 
                type="monotone" 
                dataKey="revenue" 
                stroke="#667eea" 
                fillOpacity={1} 
                fill="url(#colorRevenue)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Orders by Type */}
        <div className="chart-card">
          <h3>🍽️ Orders by Type</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={stats.ordersByType}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {stats.ordersByType.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Top Selling Items */}
        <div className="chart-card">
          <h3>🔥 Top Selling Items</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stats.topSellingItems}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#667eea" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Customer Growth */}
        <div className="chart-card">
          <h3>👥 Customer Growth</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={stats.customerGrowth}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="customers" 
                stroke="#764ba2" 
                strokeWidth={3}
                dot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Category Distribution */}
        <div className="chart-card">
          <h3>📊 Product Categories</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={stats.categoryDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {stats.categoryDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Sales Trend by Hour */}
        {timeRange === "today" && (
          <div className="chart-card full-width">
            <h3>⏰ Today's Sales by Hour</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.salesTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="sales" fill="#f6c90e" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Additional Info Cards */}
      <div className="info-section">
        <div className="info-card warning">
          <h3>⚠️ Low Stock Alert</h3>
          <p className="info-value">{stats.lowStockItems}</p>
          <p className="info-label">Items below 10 units</p>
        </div>

        <div className="info-card success">
          <h3>🤝 Suppliers</h3>
          <p className="info-value">{stats.supplierCount}</p>
          <p className="info-label">Active suppliers</p>
        </div>

        <div className="info-card info">
          <h3>📦 Best Seller</h3>
          <p className="info-value">
            {stats.topSellingItems[0]?.name || "N/A"}
          </p>
          <p className="info-label">
            {stats.topSellingItems[0]?.count || 0} orders
          </p>
        </div>
      </div>
    </div>
  );
};

export default Statistics;
