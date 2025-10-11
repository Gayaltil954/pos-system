import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom"; // ✅ added useNavigate
import CusNavi from "../Navigation/CusNavi";
import "./CusPurchaseHistory.css";
import "./CusPromotion.css"; // ✅ import promotion styles
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import cusPromoUp from "./CusPromoUp"; // ✅ import CusPromoUp component

const API_URL = "http://localhost:5000/customers";

const CusPurchaseHistory = () => {
  const { customerId: paramCustomerId } = useParams();
  const [purchaseHistory, setPurchaseHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchPhone, setSearchPhone] = useState("");
  const [customerId, setCustomerId] = useState(paramCustomerId || null);

  const navigate = useNavigate(); // ✅ initialize navigate

  const fetchPurchaseHistory = async (id) => {
    if (!id) return;
    setLoading(true);
    setError("");
    try {
      const res = await axios.post(`${API_URL}/billsByCustomer`, {
        customerId: id,
      });
      setPurchaseHistory(res.data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load purchase history.");
      setPurchaseHistory([]);
    } finally {
      setLoading(false);
    }
  };

  function getMostBoughtItems(purchaseHistory) {
    const itemCount = {};
    purchaseHistory.forEach((bill) => {
      bill.items.forEach((item) => {
        if (!itemCount[item.itemName]) {
          itemCount[item.itemName] = 0;
        }
        itemCount[item.itemName] += item.quantity;
      });
    });

    return Object.entries(itemCount)
      .map(([name, quantity]) => ({ name, quantity }))
      .sort((a, b) => b.quantity - a.quantity);
  }

  const handleSearch = async () => {
    if (!searchPhone.trim()) {
      setError("Please enter a phone number.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await axios.post(`${API_URL}/cusSearch`, {
        Cphone: searchPhone,
      });

      if (!res.data?.customer?._id) throw new Error("Customer not found");

      const id = res.data.customer._id;
      setCustomerId(id);
      fetchPurchaseHistory(id);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (paramCustomerId) {
      fetchPurchaseHistory(paramCustomerId);
    }
  }, [paramCustomerId]);

  const COLORS = [
    "#3b82f6",
    "#10b981",
    "#f59e0b",
    "#ef4444",
    "#8b5cf6",
    "#ec4899",
    "#14b8a6",
    "#6366f1",
    "#d97706",
    "#db2777",
  ];

  return (
    <div className="purchase-history">
      <div className="purchase-history-container">
        <CusNavi />
        <h1>Purchase History</h1>

        {/* Search Bar */}
        <div className="search-bar">
          <input
            type="text"
            placeholder="Enter Customer Phone"
            value={searchPhone}
            onChange={(e) => setSearchPhone(e.target.value)}
          />
          <button onClick={handleSearch}>Search</button>
        </div>
        <div className="promoPageButton">
       <button onClick={() => navigate("/CusPromotion")}>
  ✉️ Promotions
</button>
</div>
        {loading && <p>Loading...</p>}
        {error && <p style={{ color: "red" }}>{error}</p>}

        <div className="history-layout">
          {/* Left: Table of purchase history */}
          <div className="history-table-container">
            <h2>All Purchases</h2>
            {purchaseHistory.length === 0 ? (
              <p>No purchase history found.</p>
            ) : (
              <table className="history-table">
                <thead>
                  <tr>
                    <th>Bill Number</th>
                    <th>Date</th>
                    <th>Items</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {purchaseHistory.map((bill) => (
                    <tr key={bill._id}>
                      <td>{bill.billNumber}</td>
                      <td>{new Date(bill.date).toLocaleDateString()}</td>
                      <td>
                        {bill.items.map((item, idx) => (
                          <div key={idx}>
                            {item.itemName} x{item.quantity} = {item.lineTotal}
                          </div>
                        ))}
                      </td>
                      <td>{bill.totalAmount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Right: Most bought items */}
          <div className="most-bought-container">
            <h2>Most Bought Items</h2>
            <button className="promo-button1"
            onClick={() => {
            const topItem = getMostBoughtItems(purchaseHistory)[0]; // first item (most bought)
           console.log(topItem);
              
           navigate("/cusPromoUp", { state: {customerId } });
  }}
>
  ✉️ Send Promotion
</button>

            {purchaseHistory.length === 0 ? (
              <p>No data available.</p>
            ) : (
              <>
                {/* Pie Chart */}
                <div className="pie-chart-wrapper">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={getMostBoughtItems(purchaseHistory)}
                        dataKey="quantity"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        label
                      >
                        {getMostBoughtItems(purchaseHistory).map(
                          (entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={COLORS[index % COLORS.length]}
                            />
                          )
                        )}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Custom Legend */}
                <div className="custom-legend">
                  {getMostBoughtItems(purchaseHistory).map((entry, index) => (
                    <div key={`legend-${index}`} className="legend-item">
                      <span
                        className="legend-color"
                        style={{
                          backgroundColor: COLORS[index % COLORS.length],
                        }}
                      ></span>
                      <span className="legend-label">
                        {entry.name} – {entry.quantity}
                      </span>
                    </div>
                  ))}
                </div>
                {/* List View */}
                <ul>
                  {getMostBoughtItems(purchaseHistory).map((item, idx) => (
                    <li key={idx}>
                      {item.name} - {item.quantity} times
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CusPurchaseHistory;