import React, { useEffect, useState } from "react"
import "./SupplierDashboard.css"
import jsPDF from "jspdf"
import "jspdf-autotable"


function SupplierDashboard() {
  const [data, setData] = useState({
    suppliers: [],
    supplies: [],
  })

  const [searchQuery, setSearchQuery] = useState("") // 🔍 Search state
  const [alerts, setAlerts] = useState([]) // ⚠️ Alerts
  const [healthScores, setHealthScores] = useState({}) // ❤️ Supplier health

  useEffect(() => {
    // Demo data (replace with API later)
    const demoData = {
      suppliers: [
        { id: 1, name: "Fresh Coffee Co.", status: "Active", balance: 2200, volume: 150 },
        { id: 2, name: "DairyBest Ltd", status: "Active", balance: 1800, volume: 120 },
        { id: 3, name: "SugarLand Traders", status: "Inactive", balance: 950, volume: 80 },
        { id: 4, name: "Bakers Supply House", status: "Active", balance: 2600, volume: 200 },
        { id: 5, name: "Green Leaf Tea", status: "Active", balance: 1400, volume: 100 },
        { id: 6, name: "Daily Fresh Farms", status: "Inactive", balance: 1200, volume: 90 },
        { id: 7, name: "Spice World", status: "Active", balance: 2100, volume: 160 },
        { id: 8, name: "Pure Water Solutions", status: "Active", balance: 800, volume: 70 },
        { id: 9, name: "Choco Delight", status: "Active", balance: 2700, volume: 190 },
        { id: 10, name: "Cafe Essentials Ltd", status: "Active", balance: 3000, volume: 220 },
      ],
      supplies: [
        { id: 1, supplierName: "Fresh Coffee Co.", date: "2025-08-25", product: "Arabica Coffee Beans", amount: 500, status: "Delivered" },
        { id: 2, supplierName: "DairyBest Ltd", date: "2025-08-26", product: "Whole Milk", amount: 400, status: "Pending" },
        { id: 3, supplierName: "SugarLand Traders", date: "2025-08-27", product: "Brown Sugar", amount: 300, status: "Delayed" },
        { id: 4, supplierName: "Bakers Supply House", date: "2025-08-28", product: "Croissants", amount: 1200, status: "Delivered" },
        { id: 5, supplierName: "Green Leaf Tea", date: "2025-08-29", product: "Green Tea Leaves", amount: 600, status: "Delivered" },
        { id: 6, supplierName: "Daily Fresh Farms", date: "2025-08-30", product: "Fresh Eggs", amount: 700, status: "Pending" },
        { id: 7, supplierName: "Spice World", date: "2025-08-31", product: "Cinnamon Powder", amount: 200, status: "Delivered" },
        { id: 8, supplierName: "Pure Water Solutions", date: "2025-09-01", product: "Mineral Water", amount: 350, status: "Delivered" },
        { id: 9, supplierName: "Choco Delight", date: "2025-09-02", product: "Chocolate Syrup", amount: 800, status: "Delayed" },
        { id: 10, supplierName: "Cafe Essentials Ltd", date: "2025-09-03", product: "Disposable Cups", amount: 1000, status: "Delivered" },
      ],
    }

    setData(demoData)

    // ✅ Generate alerts
    const supplierAlerts = demoData.supplies
      .filter((s) => s.status !== "Delivered")
      .map((s) => `⚠️ ${s.supplierName} has a supply marked as ${s.status}`)
    setAlerts(supplierAlerts)

    // ✅ Calculate health scores
    const scores = {}
    demoData.suppliers.forEach((s) => {
      let score = 100
      if (s.status === "Inactive") score -= 30
      if (s.balance > 1500) score -= 20
      if (s.volume < 100) score -= 10
      scores[s.id] = Math.max(score, 0)
    })
    setHealthScores(scores)
  }, [])

  // === 🔍 Smart Search with Insights ===
  const getSearchResults = () => {
    const search = searchQuery.toLowerCase()
    if (!search) return { suppliers: data.suppliers, supplies: data.supplies, insights: [] }

    const matchedSuppliers = data.suppliers.filter(
      (s) =>
        s.name.toLowerCase().includes(search) ||
        s.status.toLowerCase().includes(search)
    )

    const matchedSupplies = data.supplies.filter(
      (s) =>
        s.supplierName.toLowerCase().includes(search) ||
        s.product.toLowerCase().includes(search) ||
        s.status.toLowerCase().includes(search) ||
        s.date.includes(search)
    )

    // 🔮 Generate smart insights
    const insights = []
    if (matchedSupplies.some((s) => s.status === "Pending")) {
      insights.push(`⚠️ ${matchedSupplies.filter((s) => s.status === "Pending").length} pending deliveries found`)
    }
    if (matchedSupplies.some((s) => s.status === "Delayed")) {
      insights.push(`⏳ ${matchedSupplies.filter((s) => s.status === "Delayed").length} delayed supplies`)
    }
    if (matchedSuppliers.some((s) => s.status === "Inactive")) {
      insights.push(`❌ ${matchedSuppliers.filter((s) => s.status === "Inactive").length} inactive suppliers`)
    }
    if (matchedSuppliers.length === 0 && matchedSupplies.length === 0) {
      insights.push("🔍 No matches found")
    }

    return { suppliers: matchedSuppliers, supplies: matchedSupplies, insights }
  }

  const results = getSearchResults()

  // === PDF GENERATION ===
const generateSupplierReport = () => {
  const doc = new jsPDF()
  doc.text("Supplier Report", 14, 20)
  doc.autoTable({
    head: [["Supplier", "Status", "Balance", "Volume", "Health"]],
    body: data.suppliers.map((s) => [
      s.name,
      s.status,
      `$${s.balance}`,
      s.volume,
      `${healthScores[s.id]}%`,
    ]),
    startY: 30,
  })
  doc.save("supplier_report.pdf")
}

const generateOverviewReport = () => {
  const doc = new jsPDF()
  doc.text("Supplier Overview", 14, 20)
  doc.text(`Total Suppliers: ${data.suppliers.length}`, 14, 40)
  doc.text(
    `Active Suppliers: ${data.suppliers.filter((s) => s.status === "Active").length}`,
    14,
    50
  )
  doc.text(
    `Outstanding Balance: $${data.suppliers.reduce((sum, s) => sum + s.balance, 0)}`,
    14,
    60
  )
  doc.text(`Last Delivery: ${data.supplies[0]?.date || "N/A"}`, 14, 70)
  doc.save("overview_report.pdf")
}


  return (
    <div className="supplier-dashboard">
     {/* Header */}
<header className="dashboard-header">
  <div className="header-left">
    
    <h2 className="dashboard-title">Supplier Management Dashboard</h2>
  </div>
 
</header>


      {/* 🔍 Search */}
      <div className="search-container">
        <input
          type="text"
          placeholder="Search suppliers, products, status..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* 🔍 Search Insights */}
      {searchQuery && results.insights.length > 0 && (
        <div className="section">
          <h3 className="section-title">Search Insights</h3>
          <ul className="alerts-list">
            {results.insights.map((i, idx) => (
              <li key={idx} className="alert-item">{i}</li>
            ))}
          </ul>
        </div>
      )}


      {/* Top Suppliers */}
      <div className="section">
        <h3 className="section-title">Top Suppliers</h3>
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>Supplier</th>
              <th>Status</th>
              <th>Balance</th>
              <th>Volume</th>
              <th>Health Score</th>
            </tr>
          </thead>
          <tbody>
            {results.suppliers.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>
                  <span className={`status-badge ${s.status.toLowerCase()}`}>{s.status}</span>
                </td>
                <td>${s.balance}</td>
                <td>{s.volume}</td>
                <td>{healthScores[s.id]}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Recent Supplies */}
      <div className="section">
        <h3 className="section-title">Recent Supplies</h3>
        <table className="dashboard-table">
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
            {results.supplies.map((s) => (
              <tr key={s.id}>
                <td>{s.supplierName}</td>
                <td>{s.date}</td>
                <td>{s.product}</td>
                <td>${s.amount}</td>
                <td>
                  <span
                    className={`status-badge ${
                      s.status === "Delivered"
                        ? "delivered"
                        : s.status === "Pending"
                        ? "pending"
                        : "delayed"
                    }`}
                  >
                    {s.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* PDF Buttons */}
      <div className="pdf-buttons">
        <button className="button button-primary" onClick={generateSupplierReport}>
          Download Supplier Report
        </button>
        <button className="button button-secondary" onClick={generateOverviewReport}>
          Download Overview Report
        </button>
      </div>

      {/* ⚠️ Alerts Section */}
      <div className="section">
        <h3 className="section-title">Alerts & Notifications</h3>
        {alerts.length > 0 ? (
          <ul className="alerts-list">
            {alerts.map((a, i) => (
              <li key={i} className="alert-item">{a}</li>
            ))}
          </ul>
        ) : (
          <p>No alerts 🎉</p>
        )}
      </div>

      {/* Overview (4 stat cards) */}
      <div className="overview-container">
        <div className="overview-box">
          <h3>Total Suppliers</h3>
          <p>{data.suppliers.length}</p>
        </div>
        <div className="overview-box">
          <h3>Active Suppliers</h3>
          <p>{data.suppliers.filter((s) => s.status === "Active").length}</p>
        </div>
        <div className="overview-box">
          <h3>Outstanding Balance</h3>
          <p>${data.suppliers.reduce((sum, s) => sum + s.balance, 0)}</p>
        </div>
        <div className="overview-box">
          <h3>Last Delivery</h3>
          <p>{data.supplies[0]?.date || "N/A"}</p>
        </div>
      </div>

      {/* === Charts Row === */}
      <div className="charts-row">
        {/* Bar Chart */}
        <div className="chart-card">
          <h3>Top Suppliers by Volume</h3>
          <div className="bar-chart">
            {data.suppliers.map((s) => (
              <div className="bar-wrapper" key={s.id}>
                <div
                  className="bar"
                  style={{ height: `${s.volume}px` }}
                  title={`${s.name}: ${s.volume}`}
                ></div>
                <span className="bar-label">{s.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Line Chart */}
        <div className="chart-card">
          <h3>Monthly Spending</h3>
          <div className="line-chart">
            <svg viewBox="0 0 300 150" preserveAspectRatio="none">
              <polyline
                fill="none"
                stroke="#004c70"
                strokeWidth="3"
                points="0,120 75,110 150,100 225,90 300,80"
              />
              <circle cx="0" cy="120" r="3" fill="#004c70" />
              <circle cx="75" cy="110" r="3" fill="#004c70" />
              <circle cx="150" cy="100" r="3" fill="#004c70" />
              <circle cx="225" cy="90" r="3" fill="#004c70" />
              <circle cx="300" cy="80" r="3" fill="#004c70" />
            </svg>
            <div className="line-chart-labels">
              <span>May 2025</span>
              <span>Jun 2025</span>
              <span>Jul 2025</span>
              <span>Aug 2025</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  )
}

export default SupplierDashboard
