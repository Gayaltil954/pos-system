import React, { useEffect, useState } from "react";
import axios from "axios";
import "./SupplierDashboard.css";
import jsPDF from "jspdf";
import "jspdf-autotable";
import SupplierChatbot from "./SupplierChatbot";

function SupplierDashboard() {
  const [data, setData] = useState({ suppliers: [], supplies: [] });
  const [searchQuery, setSearchQuery] = useState("");
  const [alerts, setAlerts] = useState([]);
  const [healthScores, setHealthScores] = useState({});

  // Charts state
  const [barVolumes, setBarVolumes] = useState([]);
  const [lineSpending, setLineSpending] = useState([]);

  const API_URL = "http://localhost:5000/suppliers";

  // ===== Fetch suppliers =====
  const fetchSuppliers = async () => {
    try {
      const res = await axios.get(API_URL);
      const suppliers = res.data.suppliers || [];
      setData((prev) => ({ ...prev, suppliers }));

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
    fetchSuppliers();
    const interval = setInterval(fetchSuppliers, 3000); // refresh every 3 sec
    return () => clearInterval(interval);
  }, []);

  // ===== Update charts whenever supplier data changes =====
  useEffect(() => {
    const volumes = data.suppliers.map((s) => s.productsSupplied.length * 10 + 50);
    setBarVolumes(volumes);

    const monthly = Array(12).fill(0);
    data.suppliers.forEach((s) => {
      s.productsSupplied?.forEach((p) => {
        const monthIndex = new Date(p.supplyDate).getMonth();
        monthly[monthIndex] += p.totalAmount || 0;
      });
    });
    setLineSpending(monthly);
  }, [data.suppliers]);

  // ===== Search Function =====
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
        `⚠️ ${matchedSupplies.filter((s) => s.status === "Pending").length} pending deliveries found`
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

  // ===== PDF Generators =====
  const generateSupplierReport = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Supplier Report", 14, 20);

    doc.autoTable({
      head: [["Supplier", "Status", "Balance", "Products Count", "Health"]],
      body: data.suppliers.map((s) => [
        s.supplierName,
        s.status,
        `$${s.accountBalance.toFixed(2)}`,
        s.productsSupplied.length,
        `${healthScores[s._id]}%`,
      ]),
      startY: 30,
      theme: "grid",
      headStyles: { fillColor: [142, 209, 212], textColor: 30, fontStyle: "bold" },
      alternateRowStyles: { fillColor: [245, 245, 245] },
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
      `Active Suppliers: ${data.suppliers.filter((s) => s.status === "Active").length}`,
      14,
      50
    );
    doc.text(
      `Outstanding Balance: $${data.suppliers.reduce(
        (sum, s) => sum + s.accountBalance,
        0
      ).toFixed(2)}`,
      14,
      60
    );
    doc.text(`Last Delivery: ${data.supplies[0]?.date || "N/A"}`, 14, 70);

    doc.save("overview_report.pdf");
  };

  const demoMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  return (
    <div className="SupplierDashboard-container">
      <aside className="SupplierDashboard-sidebar">
        <h2 className="SupplierDashboard-sidebarTitle">Menu</h2>
        <a href="/supplier-dashboard" className="SupplierDashboard-sidebarLink active">
          Supplier Dashboard
        </a>
        <a href="/supplier-create" className="SupplierDashboard-sidebarLink">
          + Add New Supplier
        </a>
        <a href="/supplier-read" className="SupplierDashboard-sidebarLink">
          View All Suppliers
        </a>
        <a href="#" className="SupplierDashboard-sidebarLink">
          Reports
        </a>
      </aside>

      <div className="SupplierDashboard-dashboard">
        <header className="SupplierDashboard-header">
          <h2 className="SupplierDashboard-title">Supplier Management Dashboard</h2>
        </header>

        <div className="SupplierDashboard-searchContainer">
          <input
            type="text"
            placeholder="Search suppliers, products, status..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {searchQuery && results.insights.length > 0 && (
          <div className="SupplierDashboard-section">
            <h3>Search Insights</h3>
            <ul>
              {results.insights.map((i, idx) => (
                <li key={idx}>{i}</li>
              ))}
            </ul>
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
        <div className="SupplierDashboard-section">
          <h3>Recent Supplies</h3>
          <div className="SupplierDashboard-dashboardTableWrapper">
            <table className="SupplierDashboard-dashboardTable">
              <thead>
                <tr>
                  <th>Supplier</th>
                  <th>Date</th>
                  <th>Product</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {results.supplies.map((s, i) => (
                  <tr key={i}>
                    <td>{s.supplierName}</td>
                    <td>{s.date}</td>
                    <td>{s.product}</td>
                    <td>${s.amount.toFixed(2)}</td>
                    <td>{s.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Charts Row */}
        <div className="SupplierDashboard-chartsRow">
          <div className="SupplierDashboard-chartCard">
            <h3>Top Suppliers by Products</h3>
            <div className="SupplierDashboard-barChart">
              {data.suppliers.map((s, i) => (
                <div className="SupplierDashboard-barWrapper" key={i}>
                  <div
                    className="SupplierDashboard-bar"
                    style={{ height: `${barVolumes[i]}px` }}
                    title={`${s.supplierName}: ${s.productsSupplied.length} products`}
                  ></div>
                  <span className="SupplierDashboard-barLabel">{s.supplierName}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="SupplierDashboard-chartCard">
            <h3>Monthly Spending</h3>
            <div className="SupplierDashboard-lineChart">
              <svg viewBox="0 0 600 150" preserveAspectRatio="none">
                <polyline
                  fill="none"
                  stroke="#1E5B66"
                  strokeWidth="3"
                  points={lineSpending.map((v, i) => `${i * 50},${150 - v / 10}`).join(" ")}
                />
                {lineSpending.map((v, i) => (
                  <circle key={i} cx={i * 50} cy={150 - v / 10} r="3" fill="#1E5B66" />
                ))}
              </svg>
              <div className="SupplierDashboard-lineChartLabels">
                {demoMonths.map((m, i) => (
                  <span key={i}>{m}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* PDF Buttons */}
        <div className="SupplierDashboard-pdfButtons">
          <button onClick={generateSupplierReport}>Download Supplier Report</button>
          <button onClick={generateOverviewReport}>Download Overview Report</button>
        </div>

        {/* Alerts */}
        <div className="SupplierDashboard-section">
          <h3>Alerts & Notifications</h3>
          {alerts.length > 0 ? (
            <ul>
              {alerts.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          ) : (
            <p>No alerts 🎉</p>
          )}
        </div>

        {/* Chatbot */}
        <SupplierChatbot suppliers={data.suppliers} />
      </div>
    </div>
  );
}

export default SupplierDashboard;