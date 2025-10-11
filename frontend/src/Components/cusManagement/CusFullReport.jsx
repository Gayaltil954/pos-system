import React, { useEffect, useState } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import "jspdf-autotable";
import CusNavi from "../Navigation/CusNavi";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import "./CusFullReport.css";

const API_URL = "http://localhost:5000/customers/allWithTransactions";

const CusFullReport = () => {
  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterOption, setFilterOption] = useState("all");

  // Fetch customers
  useEffect(() => {
    const fetchCustomers = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await axios.get(API_URL);
        setCustomers(res.data);
        setFilteredCustomers(res.data);
      } catch (err) {
        console.error(err);
        setError("Failed to load customer report");
      } finally {
        setLoading(false);
      }
    };
    fetchCustomers();
  }, []);

  // Search and filter
  useEffect(() => {
    const filtered = customers.filter((cus) => {
      const term = searchTerm.toLowerCase();
      return (
        cus.Cname.toLowerCase().includes(term) ||
        cus.Cemail.toLowerCase().includes(term) ||
        cus.Cphone.toString().includes(term)
      );
    });

    let finalFiltered = filtered;
    if (filterOption === "highPoints") {
      finalFiltered = filtered.filter((c) => c.loyaltyPoints >= 100);
    } else if (filterOption === "lowPoints") {
      finalFiltered = filtered.filter((c) => c.loyaltyPoints < 100);
    } else if (filterOption === "noBills") {
      finalFiltered = filtered.filter((c) => c.bills.length === 0);
    }

    setFilteredCustomers(finalFiltered);
  }, [searchTerm, filterOption, customers]);

  // 📊 Get overall most bought items
  const getOverallMostBoughtItems = () => {
    const itemCount = {};
    customers.forEach((cus) => {
      cus.bills.forEach((bill) => {
        bill.items.forEach((item) => {
          if (!itemCount[item.itemName]) itemCount[item.itemName] = 0;
          itemCount[item.itemName] += item.quantity;
        });
      });
    });

    return Object.entries(itemCount)
      .map(([name, quantity]) => ({ name, quantity }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10); // show top 10
  };

  // 📄 PDF Download
  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Customer Full Report", 14, 15);
    doc.setFontSize(12);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 25);

    const tableColumn = [
      "Name",
      "Email",
      "Phone",
      "Loyalty Points",
      "No. of Bills",
      "Total Spent (Rs)",
    ];

    const tableRows = filteredCustomers.map((cus) => {
      const totalSpent = cus.bills.reduce(
        (sum, bill) => sum + (bill.totalAmount || 0),
        0
      );
      return [
        cus.Cname,
        cus.Cemail,
        cus.Cphone,
        cus.loyaltyPoints,
        cus.bills.length,
        totalSpent.toFixed(2),
      ];
    });

    doc.autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 35,
      styles: { fontSize: 10, cellPadding: 3 },
      headStyles: { fillColor: [14, 105, 115] },
    });

    doc.save("Customer_Full_Report.pdf");
  };

  const overallItems = getOverallMostBoughtItems();

  return (
    <div className="cus-report-page">
      <CusNavi />

      <div className="cus-report-container">
        <h1 className="cus-report-title">Customer Full Report</h1>

        <div className="cus-report-controls">
          <input
            type="text"
            placeholder="🔍 Search by name, email, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="cus-search-input"
          />

          <select
            className="cus-filter-select"
            value={filterOption}
            onChange={(e) => setFilterOption(e.target.value)}
          >
            <option value="all">All Customers</option>
            <option value="highPoints">High Loyalty (≥100)</option>
            <option value="lowPoints">Low Loyalty (&lt;100)</option>
            <option value="noBills">No Transactions</option>
          </select>

          <button className="cus-download-btn" onClick={handleDownloadPDF}>
            ⬇️ Download PDF
          </button>
        </div>

        {loading && <p className="loading">Loading data...</p>}
        {error && <p className="error">{error}</p>}

        <div className="cus-table-wrapper">
          <table className="cus-report-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Loyalty Points</th>
                <th>Bill Count</th>
                <th>Total Spent (Rs)</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="no-data">
                    No matching records found
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((cus) => {
                  const totalSpent = cus.bills.reduce(
                    (sum, bill) => sum + (bill.totalAmount || 0),
                    0
                  );
                  return (
                    <tr key={cus._id}>
                      <td>{cus.Cname}</td>
                      <td>{cus.Cemail}</td>
                      <td>{cus.Cphone}</td>
                      <td>{cus.loyaltyPoints}</td>
                      <td>{cus.bills.length}</td>
                      <td>{totalSpent.toFixed(2)}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* 📊 Overall Most Bought Items Section */}
        <div className="overall-items-section">
          <h2>Top Purchased Items (All Customers)</h2>
          {overallItems.length === 0 ? (
            <p>No purchase data available.</p>
          ) : (
            <div className="bar-chart-wrapper">
              <ResponsiveContainer width="100%" height={400}>
                <BarChart
                  data={overallItems}
                  margin={{ top: 20, right: 30, left: 20, bottom: 80 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="name"
                    angle={-40}
                    textAnchor="end"
                    interval={0}
                    height={100}
                  />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="quantity" fill="#0E6973" barSize={50} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CusFullReport;