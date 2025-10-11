import React, { useState, useEffect } from "react";
import axios from "axios";
import "./cusPage.css";
import "./cusPopUp.css";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useNavigate } from "react-router-dom";
import { FaEdit, FaTrash } from "react-icons/fa";
import { Line } from "react-chartjs-2";

import CusNavi from "../Navigation/CusNavi";
import CusPopUp from "./cusPopUp"; // Popup component

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const API_URL = "http://localhost:5000/customers";

const CusPage = () => {
  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showRedeem, setShowRedeem] = useState(false);
  const [redeemAmount, setRedeemAmount] = useState("");
  const [popupCustomer, setPopupCustomer] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [botOpen, setBotOpen] = useState(false); // ✅ For Bot toggle
  const navigate = useNavigate();

  // Demo fallback customers
  const demoCustomers = [
    { _id: "1", Cname: "John Doe", Cemail: "john@example.com", Cphone: "0771234567", loyaltyPoints: 150 },
    { _id: "2", Cname: "Jane Smith", Cemail: "jane@example.com", Cphone: "0779876543", loyaltyPoints: 200 },
    { _id: "3", Cname: "Bob Johnson", Cemail: "bob@example.com", Cphone: "0771122334", loyaltyPoints: 50 },
  ];

  const [purchaseHistory, setPurchaseHistory] = useState([]);

  const fetchPurchaseHistory = async (customerId) => {
    try {
      const res = await axios.post("http://localhost:5000/customers/billsByCustomer", {
        customerId,
      });
      setPurchaseHistory(res.data);
    } catch (err) {
      console.error("Failed to fetch purchase history:", err);
      setPurchaseHistory([]);
    }
  };

  const purchaseData = {
    labels: purchaseHistory.map((b) =>
      new Date(b.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })
    ),
    datasets: [
      {
        label: "Total Amount",
        data: purchaseHistory.map((b) => b.totalAmount),
        borderColor: "#007bff",
        backgroundColor: "rgba(0,123,255,0.2)",
        tension: 0.4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { display: true, position: "top" },
      title: { display: true, text: "Purchase History" },
    },
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const res = await axios.get(`${API_URL}?limit=10`);
      setCustomers(res.data.length ? res.data : demoCustomers);
    } catch (err) {
      console.error(err);
      setCustomers(demoCustomers);
      setError("Failed to fetch customers. Showing demo data.");
    }
  };

  const filteredCustomers = customers.filter(
    (c) =>
      c.Cname.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.Cemail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.Cphone.includes(searchTerm)
  );

  // ===== Redeem Points =====
  const handleRedeem = async () => {
    const amount = parseInt(redeemAmount, 10);
    if (!amount || amount <= 0) return;
    if (amount > selectedCustomer.loyaltyPoints) {
      alert("Cannot redeem more than available points");
      return;
    }

    try {
      await axios.put(`${API_URL}/${selectedCustomer._id}`, {
        loyaltyPoints: selectedCustomer.loyaltyPoints - amount,
      });

      setCustomers((prev) =>
        prev.map((c) =>
          c._id === selectedCustomer._id
            ? { ...c, loyaltyPoints: c.loyaltyPoints - amount }
            : c
        )
      );

      setSelectedCustomer((prev) => ({
        ...prev,
        loyaltyPoints: prev.loyaltyPoints - amount,
      }));

      setRedeemAmount("");
      setShowRedeem(false);
    } catch (err) {
      console.error("Redeem failed:", err);
      alert("Redeem failed, please try again.");
    }
  };

  // ===== Add / Edit Customer =====
  const handleAddCustomerClick = () => {
    setPopupCustomer(null); // Add new customer
    setShowPopup(true);
  };

  const handleEditCustomer = (customer) => {
    setPopupCustomer(customer); // Edit existing customer
    setShowPopup(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this customer?")) return;
    try {
      await axios.delete(`${API_URL}/${id}`);
      setCustomers((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Customer List", 14, 20);
    const tableColumn = ["Name", "Email", "Phone", "Loyalty Points"];
    const tableRows = filteredCustomers.map((c) => [
      c.Cname,
      c.Cemail,
      c.Cphone,
      c.loyaltyPoints,
    ]);
    autoTable(doc, { head: [tableColumn], body: tableRows, startY: 30 });
    doc.save("customers.pdf");
  };

  return (
    <div className="CustomerDashboard-container">
      {/* Pass Add Customer click to CusNavi */}
      <CusNavi onAddCustomerClick={handleAddCustomerClick} />
    
      {/* Main content */}
      <div className="CustomerDashboard-main">
        {/* Sidebar links */}
        <div className="CustomerDashboard-sidebarLinks">
          <a href="/dashboard" className="CustomerDashboard-sidebarLink">
            Admin Dashboard
          </a>

          <button
            onClick={handleAddCustomerClick}
            className="CustomerDashboard-addBtn"
          >
            Add Customer
          </button>
        </div>
      </div>

      <div className="CustomerDashboard-dashboard">
        <div className="CustomerDashboard-headerContainer">
          <header className="CustomerDashboard-header">
            <h1 className="-titleCustomerDashboard">Customer Management</h1>
          </header>

          <div className="CustomerDashboard-searchContainer">
            <input
              type="text"
              placeholder="Search by name, email or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {error && <p className="CustomerDashboard-error">{error}</p>}

        <div className="CustomerDashboard-mainCard">
          {/* ==== Customer List ==== */}
          <div className="CustomerDashboard-card-list">
            <h3 className="CustomerDashboard-cardTitle">Customer List</h3>
            <table className="CustomerDashboard-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((c) => (
                  <tr key={c._id}>
                    <td>
                      <button
                        className="CustomerDashboard-linkBtn"
                        onClick={() => {
                          setSelectedCustomer(c);
                          fetchPurchaseHistory(c._id);
                        }}
                      >
                        {c.Cname}
                      </button>
                    </td>
                    <td>{c.Cemail}</td>
                    <td>{c.Cphone}</td>
                    <td className="CustomerDashboard-actions">
                      <button
                        className="CustomerDashboard-iconBtn"
                        onClick={() => handleEditCustomer(c)}
                        title="Edit"
                      >
                        <FaEdit />
                      </button>
                      <button
                        className="CustomerDashboard-iconBtn delete"
                        onClick={() => handleDelete(c._id)}
                        title="Delete"
                      >
                        <FaTrash />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button onClick={downloadPDF} className="CustomerDashboard-downloadBtn">
              Download PDF
            </button>
          </div>

          {/* ==== Customer Details ==== */}
          <div className="CustomerDashboard-card-details">
            <h3 className="CustomerDashboard-cardTitle">Customer Details</h3>

            {selectedCustomer ? (
              <div className="CustomerDashboard-detailsLayout">
                <div className="CustomerDashboard-info">
                  <p><strong>Name:</strong> {selectedCustomer.Cname}</p>
                  <p><strong>Email:</strong> {selectedCustomer.Cemail}</p>
                  <p><strong>Phone:</strong> {selectedCustomer.Cphone}</p>
                </div>

                <div className="CustomerDashboard-loyalty">
                  <div className="CustomerDashboard-points">
                    {selectedCustomer.loyaltyPoints}
                  </div>
                  <span className="CustomerDashboard-loyalty-badge">
                    {selectedCustomer.loyaltyPoints >= 100 ? "Gold Member" : "Standard Member"}
                  </span>

                  <button
                    className="CustomerDashboard-redeemBtn"
                    onClick={() => setShowRedeem(true)}
                  >
                    Redeem
                  </button>
                </div>
              </div>
            ) : (
              <p>Select a customer to view details.</p>
            )}

            {selectedCustomer && (
              <div className="CustomerDashboard-actionsNav">
                <button onClick={() => navigate(`/CusPurchaseHistory/${selectedCustomer._id}`)}>Purchase History</button>
              </div>
            )}

            <div className="CustomerDashboard-card-graph">
              {purchaseHistory.length > 0 ? (
                <>
                  <Line data={purchaseData} options={chartOptions} />

                  <h4>Purchase History Table</h4>
                  <table className="CustomerDashboard-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Bill No</th>
                        <th>Order Type</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {purchaseHistory.map((b) => (
                        <tr key={b._id}>
                          <td>{new Date(b.date).toLocaleDateString()}</td>
                          <td>{b.billNumber}</td>
                          <td>{b.orderType}</td>
                          <td>{b.totalAmount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              ) : (
                <p>No purchase history available.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Redeem Modal */}
      {showRedeem && (
        <div className="CustomerDashboard-modalOverlay">
          <div className="CustomerDashboard-modal">
            <h4>Redeem Points</h4>
            <p>Available: {selectedCustomer?.loyaltyPoints}</p>
            <input
              type="number"
              min="1"
              max={selectedCustomer?.loyaltyPoints}
              value={redeemAmount}
              onChange={(e) => setRedeemAmount(e.target.value)}
              placeholder="Enter points to redeem"
            />
            <div className="CustomerDashboard-modalActions">
              <button onClick={handleRedeem}>Redeem</button>
              <button onClick={() => setShowRedeem(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Customer Popup */}
      {showPopup && (
        <CusPopUp
          customerToEdit={popupCustomer}
          onSave={(data) => {
            if (popupCustomer) {
              setCustomers(customers.map((c) => (c._id === data._id ? data : c)));
            } else {
              setCustomers([...customers, data]);
            }
            setShowPopup(false);
          }}
          onClose={() => setShowPopup(false)}
        />
      )}

      {/* ✅ Floating Botpress AI Chatbot */}
      <div style={{ position: "fixed", bottom: "20px", right: "20px", zIndex: 9999 }}>
        {botOpen ? (
          <div
            style={{
              width: "350px",
              height: "500px",
              border: "1px solid #ddd",
              borderRadius: "8px",
              overflow: "hidden",
              background: "#fff",
              boxShadow: "0px 4px 12px rgba(0,0,0,0.15)",
              position: "relative",
            }}
          >
            {/* Close button */}
            <button
              onClick={() => setBotOpen(false)}
              style={{
                position: "absolute",
                top: "5px",
                right: "5px",
                background: "#f44336",
                color: "#fff",
                border: "none",
                borderRadius: "50%",
                width: "30px",
                height: "30px",
                cursor: "pointer",
                fontSize: "16px",
              }}
            >
              ✖
            </button>

            {/* Bot Iframe */}
            <iframe
              title="AI Bot"
              src="https://cdn.botpress.cloud/webchat/v3.3/shareable.html?configUrl=https://files.bpcontent.cloud/2025/09/03/17/20250903173106-CHNN9CND.json"
              style={{ width: "100%", height: "100%", border: "none" }}
            />
          </div>
        ) : (
          // Floating toggle button
          <button
            onClick={() => setBotOpen(true)}
            style={{
              width: "60px",
              height: "60px",
              borderRadius: "50%",
              background: "#007bff",
              color: "#fff",
              border: "none",
              cursor: "pointer",
              fontSize: "24px",
              boxShadow: "0px 4px 12px rgba(0,0,0,0.2)",
            }}
          >
            🤖
          </button>
        )}
      </div>
    </div>
  );
};

export default CusPage;