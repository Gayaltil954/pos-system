import React, { useEffect, useState } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import "jspdf-autotable";
import SupplierChatbot from "./SupplierChatbot";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import "./SupplierDashboard.css";

ChartJS.register(ArcElement, Tooltip, Legend);

function SupplierDashboard() {
  const [data, setData] = useState({ suppliers: [], supplies: [] });
  const [searchQuery, setSearchQuery] = useState("");
  const [alerts, setAlerts] = useState([]);
  const [healthScores, setHealthScores] = useState({});
  const [barVolumes, setBarVolumes] = useState([]);
  const [lineSpending, setLineSpending] = useState([]);

  const API_URL = "http://localhost:5000/suppliers";

  const [lastNotification, setLastNotification] = useState(null);

  // Fetch suppliers
  const fetchSuppliers = async () => {
    try {
      const res = await axios.get(API_URL);

      // Ensure each supplier has a status
      const suppliers = (res.data.suppliers || []).map((s) => ({
        ...s,
        status: s.status || "Active",
      }));
      setData((prev) => ({ ...prev, suppliers }));

      // Flatten supplies
      const supplies = suppliers.flatMap((s) =>
        s.productsSupplied.map((p) => ({
          supplierName: s.supplierName,
          date: p.supplyDate,
          product: p.productName,
          amount: parseFloat(p.totalAmount),
          status: p.status || "Delivered",
        }))
      );
      setData((prev) => ({ ...prev, supplies }));

      // Alerts
      const supplierAlerts = supplies
        .filter((s) => s.status !== "Delivered")
        .map((s) => `⚠️ ${s.supplierName} has a supply marked as ${s.status}`);
      setAlerts(supplierAlerts);

      // Health scores
      const scores = {};
      suppliers.forEach((s) => {
        let score = 100;
        if (s.status === "Inactive") score -= 30;
        if (s.accountBalance > 1500) score -= 20;
        if ((s.productsSupplied?.length || 0) < 1) score -= 10;
        scores[s._id] = Math.max(score, 0);
      });
      setHealthScores(scores);
    } catch (err) {
      console.error("Failed to fetch suppliers:", err);
    }
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem('lastSupplierNotification');
      if (raw) setLastNotification(JSON.parse(raw));
    } catch {}
  }, []);

  useEffect(() => {
    fetchSuppliers();
    const interval = setInterval(fetchSuppliers, 5000);
    return () => clearInterval(interval);
  }, []);

  // Charts
  useEffect(() => {
    const volumes = data.suppliers.map((s) => s.productsSupplied.length * 15 + 50);
    setBarVolumes(volumes);

    const monthly = Array(12).fill(0);
    data.suppliers.forEach((s) =>
      s.productsSupplied?.forEach((p) => {
        const monthIndex = new Date(p.supplyDate).getMonth();
        monthly[monthIndex] += p.totalAmount || 0;
      })
    );
    setLineSpending(monthly);
  }, [data.suppliers]);

  // Search
  const getSearchResults = () => {
    const search = searchQuery.toLowerCase();
    if (!search)
      return { suppliers: data.suppliers, supplies: data.supplies, insights: [] };

    const matchedSuppliers = data.suppliers.filter(
      (s) =>
        s.supplierName.toLowerCase().includes(search) ||
        s.status.toLowerCase().includes(search)
    );

    const matchedSupplies = data.supplies.filter(
      (s) =>
        s.supplierName.toLowerCase().includes(search) ||
        s.product.toLowerCase().includes(search) ||
        s.status.toLowerCase().includes(search) ||
        s.date.includes(search)
    );

    const insights = [];
    if (matchedSupplies.some((s) => s.status === "Pending")) {
      insights.push(
        `⚠️ ${matchedSupplies.filter((s) => s.status === "Pending").length} pending deliveries`
      );
    }
    if (matchedSupplies.some((s) => s.status === "Delayed")) {
      insights.push(
        `⏳ ${matchedSupplies.filter((s) => s.status === "Delayed").length} delayed supplies`
      );
    }
    if (matchedSuppliers.some((s) => s.status === "Inactive")) {
      insights.push(
        `❌ ${matchedSuppliers.filter((s) => s.status === "Inactive").length} inactive suppliers`
      );
    }
    if (matchedSuppliers.length === 0 && matchedSupplies.length === 0) {
      insights.push("🔍 No matches found");
    }

    return { suppliers: matchedSuppliers, supplies: matchedSupplies, insights };
  };

  const results = getSearchResults();
  const demoMonths = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  // PDF functions
  const generateSupplierReport = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Supplier Report", 14, 20);

    doc.autoTable({
      head: [["Supplier","Status","Balance","Products","Health"]],
      body: data.suppliers.map((s)=>[
        s.supplierName,
        s.status,
        `$${s.accountBalance.toFixed(2)}`,
        s.productsSupplied.length,
        `${healthScores[s._id]}%`
      ]),
      startY:30,
      theme:"grid",
      headStyles:{fillColor:[142,209,212],textColor:30,fontStyle:"bold"},
      alternateRowStyles:{fillColor:[245,245,245]},
    });

    doc.save("supplier_report.pdf");
  };

  const generateOverviewReport = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Supplier Overview", 14, 20);

    doc.setFontSize(12);
    doc.text(`Total Suppliers: ${data.suppliers.length}`, 14, 40);
    doc.text(
      `Active Suppliers: ${data.suppliers.filter(s=>s.status==="Active").length}`,
      14,
      50
    );
    doc.text(
      `Outstanding Balance: $${data.suppliers.reduce((sum,s)=>sum+s.accountBalance,0).toFixed(2)}`,
      14,
      60
    );
    doc.text(`Last Delivery: ${data.supplies[0]?.date || "N/A"}`, 14, 70);

    doc.save("overview_report.pdf");
  };

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <aside className="dashboard-sidebar">
        <h2>Menu</h2>
        <a href="/supplier-dashboard" className="active">Dashboard</a>
        <a href="/supplier-create">+ Add Supplier</a>
        <a href="/supplier-read">View Suppliers</a>
        <a href="/supplier-profiles">Profiles</a>
        <a href="/top-suppliers">Elite Suppliers</a>
        
      </aside>

      {/* Main Content */}
      <div className="dashboard-main">
        <header className="dashboard-header">
          <h2>Supplier Management Dashboard</h2>
        </header>

        {/* KPI Cards */}
        <div className="dashboard-kpi-row">
          <div className="kpi-card total-suppliers">
            <div className="kpi-icon">👥</div>
            <div className="kpi-info">
              <h4>Total Suppliers</h4>
              <p>{data.suppliers.length}</p>
            </div>
          </div>
          <div className="kpi-card active-suppliers">
            <div className="kpi-icon">✅</div>
            <div className="kpi-info">
              <h4>Active Suppliers</h4>
              <p>{data.suppliers.filter(s=>s.status==="Active").length}</p>
            </div>
          </div>
          <div className="kpi-card pending-deliveries">
            <div className="kpi-icon">⏳</div>
            <div className="kpi-info">
              <h4>Pending Deliveries</h4>
              <p>{data.supplies.filter(s=>s.status==="Pending").length}</p>
            </div>
          </div>
          <div className="kpi-card total-balance">
            <div className="kpi-icon">💰</div>
            <div className="kpi-info">
              <h4>Total Balance</h4>
              <p>${data.suppliers.reduce((sum,s)=>sum+s.accountBalance,0).toFixed(2)}</p>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="dashboard-searchContainer">
          <input
            type="text"
            placeholder="Search suppliers, products, status..."
            value={searchQuery}
            onChange={(e)=>setSearchQuery(e.target.value)}
          />
        </div>

        {/* Alerts */}
        {searchQuery && results.insights.length > 0 && (
          <div className="dashboard-section">
            <h3>Search Insights</h3>
            <ul>{results.insights.map((i,idx)=><li key={idx}>{i}</li>)}</ul>
          </div>
        )}

        {/* Top Suppliers Table */}
        <div className="SupplierDashboard-section">
          <h3>Top Suppliers</h3>
          <div className="SupplierDashboard-dashboardTableWrapper">
            <table className="SupplierDashboard-dashboardTable">
              <thead>
                <tr>
                  <th>Supplier</th>
                  <th>Status</th>
                  <th>Balance</th>
                  <th>Products Count</th>
                  <th>Health Score</th>
                </tr>
              </thead>
              <tbody>
                {results.suppliers.map((s) => (
                  <tr key={s._id}>
                    <td>{s.supplierName}</td>
                    <td>{s.status}</td>
                    <td>${s.accountBalance.toFixed(2)}</td>
                    <td>{s.productsSupplied.length}</td>
                    <td>{healthScores[s._id]}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Supplies Table */}
        <div className="dashboard-section">
          <h3>Recent Supplies</h3>
          <div className="dashboard-tableWrapper">
            <table>
              <thead>
                <tr>
                  <th>Supplier</th>
                  <th>Date</th>
                  <th>Product</th>
                  <th>Amount</th>
                  
                </tr>
              </thead>
              <tbody>
                {results.supplies.map((s,i)=>(
                  <tr key={i}>
                    <td>{s.supplierName}</td>
                    <td>{s.date}</td>
                    <td>{s.product}</td>
                    <td>${s.amount.toFixed(2)}</td>
                    
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Charts */}
        <div className="dashboard-chartsRow">
          <div className="chart-card">
            <h3>Top Suppliers by Products</h3>
            <div className="bar-chart">
              {data.suppliers.map((s,i)=>(
                <div key={i} className="bar-wrapper">
                  <div className="bar" style={{height:`${barVolumes[i]}px`}} title={`${s.supplierName}: ${s.productsSupplied.length} products`}></div>
                  <span className="bar-label">{s.supplierName}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="chart-card">
            <h3>Monthly Spending</h3>
            <Pie
              data={{
                labels: demoMonths,
                datasets:[{
                  label:"Monthly Spending",
                  data:lineSpending,
                  backgroundColor:[
                    "#3b82f6","#10b981","#f59e0b","#ef4444","#6366f1","#f97316",
                    "#6b7280","#14b8a6","#8b5cf6","#f43f5e","#22d3ee","#facc15"
                  ],
                  borderWidth:1
                }]
              }}
              options={{plugins:{legend:{position:"bottom"}}}}
            />
          </div>
        </div>

        {/* PDF Buttons */}
        <div className="dashboard-pdfButtons">
          <button onClick={generateSupplierReport}>Download Supplier Report</button>
          <button onClick={generateOverviewReport}>Download Overview Report</button>
        </div>

        {/* Alerts */}
        <div className="dashboard-section">
          <h3>Alerts & Notifications</h3>
{/* ====== Last Low-Stock Notification ====== */}
        {lastNotification && (
          <div className="SupplierDashboard-section">
            <h3 className="SupplierDashboard-sectionTitle">Last Low-Stock Notification</h3>
            <div className="SupplierDashboard-card" style={{ padding: 12, border: '1px solid #e5e7eb', borderRadius: 8 }}>
              <div><strong>Product:</strong> {lastNotification.productName}</div>
              <div><strong>Subject:</strong> {lastNotification.subject}</div>
              <div style={{ whiteSpace: 'pre-wrap', marginTop: 8 }}>{lastNotification.text}</div>
              <div style={{ marginTop: 8 }}>
                <strong>Sent:</strong> {lastNotification.sent} • <strong>Threshold:</strong> {lastNotification.threshold} • <strong>At:</strong> {new Date(lastNotification.timestamp).toLocaleString()}
              </div>
              {Array.isArray(lastNotification.notifications) && lastNotification.notifications.length > 0 && (
                <ul className="SupplierDashboard-alertsList" style={{ marginTop: 8 }}>
                  {lastNotification.notifications.map((n, idx) => (
                    <li key={idx} className="SupplierDashboard-alertItem">
                      {(n.supplierName || n.email || n.supplierId)}: {n.status}{n.error ? ` - ${String(n.error)}` : ''}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}        </div>

        {/* Chatbot */}
        <SupplierChatbot suppliers={data.suppliers}/>
      </div>
    </div>
  );
}

export default SupplierDashboard;