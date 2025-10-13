import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar, Pie } from "react-chartjs-2";
import { useNavigate } from "react-router-dom";
import "./TopSuppliers.css";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

function TopSuppliers() {
  const navigate = useNavigate();
  const [suppliers, setSuppliers] = useState([]);
  const [healthScores, setHealthScores] = useState({});
  const [scoreDetails, setScoreDetails] = useState({});
  const [sortConfig, setSortConfig] = useState({ key: "score", direction: "desc" });

  const API_URL = "http://localhost:5000/suppliers";

  useEffect(() => {
    const fetchSuppliers = async () => {
      try {
        const res = await axios.get(API_URL);
        const data = res.data.suppliers || [];

        const scores = {};
        const details = {};
        data.forEach((s) => {
          let score = 100;
          const reasons = [];

          if (s.status === "Inactive") {
            score -= 30;
            reasons.push("Inactive status -30");
          }
          if (s.accountBalance > 1500) {
            score -= 20;
            reasons.push("High balance -20");
          }
          if ((s.productsSupplied?.length || 0) < 1) {
            score -= 10;
            reasons.push("No products supplied -10");
          }

          scores[s._id] = Math.max(score, 0);
          details[s._id] = reasons;
        });

        setSuppliers(data);
        setHealthScores(scores);
        setScoreDetails(details);
      } catch (err) {
        console.error("Failed to fetch suppliers:", err);
      }
    };

    fetchSuppliers();
  }, []);

  const sortedSuppliers = [...suppliers].sort((a, b) => {
    let aVal =
      sortConfig.key === "score"
        ? healthScores[a._id] || 0
        : sortConfig.key === "products"
        ? a.productsSupplied.length
        : sortConfig.key === "balance"
        ? a.accountBalance
        : 0;
    let bVal =
      sortConfig.key === "score"
        ? healthScores[b._id] || 0
        : sortConfig.key === "products"
        ? b.productsSupplied.length
        : sortConfig.key === "balance"
        ? b.accountBalance
        : 0;

    return sortConfig.direction === "asc" ? aVal - bVal : bVal - aVal;
  });

  const topSuppliers = sortedSuppliers.slice(0, 5);
  const barData = {
    labels: topSuppliers.map((s) => s.supplierName),
    datasets: [
      {
        label: "Health Score",
        data: topSuppliers.map((s) => healthScores[s._id]),
        backgroundColor: "#3b82f6",
      },
    ],
  };

  const pieData = {
    labels: ["Active", "Inactive"],
    datasets: [
      {
        label: "Supplier Status",
        data: [
          suppliers.filter((s) => s.status === "Active").length,
          suppliers.filter((s) => s.status === "Inactive").length,
        ],
        backgroundColor: ["#10b981", "#ef4444"],
      },
    ],
  };

  const getHealthColor = (score) => {
    if (score >= 80) return "top-health-score-high";
    if (score >= 50) return "top-health-score-medium";
    return "top-health-score-low";
  };

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  return (
    <div className="top-dashboard-main">
      {/* Back Button */}
      <button className="top-back-button" onClick={() => navigate("/supplier-dashboard")}>
        ← Back to Dashboard
      </button>

      <h2>🏆 Top Suppliers</h2>

      {/* Supplier Table */}
      <div className="top-supplier-section">
        <div className="top-supplier-table-wrapper">
          <table className="top-supplier-table">
            <thead>
              <tr>
                <th onClick={() => handleSort("name")}>Supplier</th>
                <th onClick={() => handleSort("status")}>Status</th>
                <th onClick={() => handleSort("balance")}>Balance</th>
                <th onClick={() => handleSort("products")}>Products Count</th>
                <th onClick={() => handleSort("score")}>Health Score</th>
              </tr>
            </thead>
            <tbody>
              {sortedSuppliers.map((s) => (
                <tr key={s._id}>
                  <td>{s.supplierName}</td>
                  <td>{s.status}</td>
                  <td>${s.accountBalance.toFixed(2)}</td>
                  <td>{s.productsSupplied.length}</td>
                  <td className={getHealthColor(healthScores[s._id])}>
                    {healthScores[s._id]}%
                    {scoreDetails[s._id] && (
                      <ul className="top-score-reasons">
                        {scoreDetails[s._id].map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Charts */}
      <div className="top-charts-row">
        <div className="top-chart-card">
          <h3>Top 5 Suppliers by Health Score</h3>
          <Bar
            data={barData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { display: false } },
            }}
          />
        </div>
        <div className="top-chart-card">
          <h3>Active vs Inactive Suppliers</h3>
          <Pie
            data={pieData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { position: "bottom" } },
            }}
          />
        </div>
      </div>
    </div>
  );
}

export default TopSuppliers;
