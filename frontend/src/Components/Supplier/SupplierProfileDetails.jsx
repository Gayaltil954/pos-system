import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
  PieChart, Pie, Cell
} from "recharts";
import "./SupplierProfileDetails.css";

const COLORS = ["#f6c90e", "#e27d60", "#85dcb"];

function SupplierProfileDetailsCafe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [supplier, setSupplier] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState([]);

  const fetchSupplier = () => {
    axios
      .get(`http://localhost:5000/suppliers/${id}`)
      .then((res) => {
        const s = res.data;
        setSupplier(s);

        // Prepare chart data: monthly orders
        const months = Array(12).fill(0);
        s.orders?.forEach(order => {
          const month = new Date(order.date).getMonth();
          months[month]++;
        });
        const chartArray = months.map((count, i) => ({
          month: new Date(0, i).toLocaleString("en-US", { month: "short" }),
          orders: count,
        }));
        setChartData(chartArray);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSupplier();
    const interval = setInterval(fetchSupplier, 5000);
    return () => clearInterval(interval);
  }, [id]);

  if (loading) return <p className="loading">Loading supplier details...</p>;
  if (!supplier) return <p className="loading">Supplier not found.</p>;

  const { supplierName, contactPerson, email, phoneNumber, address, productType, accountBalance, status, orders, rating, productsSupplied = [] } = supplier;

  // Pie chart: delivery status
  const deliveryData = [
    { name: "Delivered", value: productsSupplied.filter(p => p.status === "Delivered").length },
    { name: "Pending", value: productsSupplied.filter(p => p.status === "Pending").length },
    { name: "Delayed", value: productsSupplied.filter(p => p.status === "Delayed").length },
  ];

  return (
    <div className="cafe-supplier-details-page">
      <button className="back-btn" onClick={() => navigate("/supplier-profiles")}>
        ← Back to Profiles
      </button>

      <div className="cafe-supplier-card">
        <h1 className="supplier-name">{supplierName || "Unnamed Supplier"}</h1>

        <div className="supplier-info">
          <p><strong>Contact:</strong> {contactPerson || "N/A"}</p>
          <p><strong>Email:</strong> {email || "N/A"}</p>
          <p><strong>Phone:</strong> {phoneNumber || "N/A"}</p>
          <p><strong>Address:</strong> {address || "N/A"}</p>
          <p><strong>Product Type:</strong> {productType || "N/A"}</p>
          <p><strong>Balance:</strong> ${(accountBalance ?? 0).toFixed(2)}</p>
          <p><strong>Status:</strong> {status || "N/A"}</p>
        </div>

        <div className="charts-container">
          <div className="chart-card">
            <h3>Monthly Orders</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0e6df"/>
                <XAxis dataKey="month" stroke="#6b4c3b" />
                <YAxis stroke="#6b4c3b"/>
                <Tooltip />
                <Line type="monotone" dataKey="orders" stroke="#e27d60" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card">
            <h3>Delivery Status</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={deliveryData} dataKey="value" nameKey="name" outerRadius={60} label>
                  {deliveryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SupplierProfileDetailsCafe;