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
  const [lastUpdated, setLastUpdated] = useState(null);
  const [error, setError] = useState(null);

  const fetchSupplier = () => {
    console.log('🔄 Fetching supplier details for ID:', id);
    axios
      .get(`http://localhost:5000/suppliers/${id}`)
      .then((res) => {
        // Backend returns { supplier: {...} }, so we need to extract it
        const s = res.data.supplier || res.data;
        console.log('✅ Supplier data received:', s);
        setSupplier(s);
        setError(null);
        setLastUpdated(new Date());

        // Prepare chart data: quantity supplied per product
        if (s.productsSupplied && s.productsSupplied.length > 0) {
          const productChartData = s.productsSupplied.map(p => ({
            product: p.productName,
            quantity: p.quantitySupplied || 0,
            lastSupplied: p.lastSupplied ? new Date(p.lastSupplied).toLocaleDateString() : 'N/A'
          }));
          setChartData(productChartData);
        } else {
          setChartData([]);
        }
      })
      .catch(err => {
        console.error('❌ Error fetching supplier:', err);
        setError('Failed to load supplier details. Please check if the server is running.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSupplier();
    // Refresh every 30 seconds for real-time updates
    const interval = setInterval(fetchSupplier, 30000);
    return () => clearInterval(interval);
  }, [id]);

  if (loading) {
    return (
      <div className="cafe-supplier-details-page">
        <div className="loading-container">
          <div className="spinner"></div>
          <p className="loading">Loading supplier details...</p>
        </div>
      </div>
    );
  }

  if (error || !supplier) {
    return (
      <div className="cafe-supplier-details-page">
        <button className="back-btn" onClick={() => navigate("/supplier-profiles")}>
          ← Back to Profiles
        </button>
        <div className="error-container">
          <p className="error-message">{error || "Supplier not found."}</p>
          <button className="retry-btn" onClick={fetchSupplier}>
            🔄 Retry
          </button>
        </div>
      </div>
    );
  }

  const { 
    supplierName, 
    contactPerson, 
    email, 
    phoneNumber, 
    address, 
    productType, 
    accountBalance, 
    status, 
    paymentTerms,
    notes,
    productsSupplied = [] 
  } = supplier;

  // Calculate statistics
  const totalProducts = productsSupplied.length;
  const totalQuantitySupplied = productsSupplied.reduce((sum, p) => sum + (p.quantitySupplied || 0), 0);
  const avgQuantityPerProduct = totalProducts > 0 ? (totalQuantitySupplied / totalProducts).toFixed(0) : 0;

  // Pie chart: product distribution by quantity
  const productDistribution = productsSupplied.slice(0, 5).map(p => ({
    name: p.productName,
    value: p.quantitySupplied || 0
  }));

  return (
    <div className="cafe-supplier-details-page">
      {/* Header */}
      <div className="details-header">
        <button className="back-btn" onClick={() => navigate("/supplier-profiles")}>
          ← Back to Profiles
        </button>
        <div className="header-actions">
          <button className="refresh-btn" onClick={fetchSupplier}>
            🔄 Refresh
          </button>
          {lastUpdated && (
            <span className="last-updated">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </span>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="cafe-supplier-card">
        {/* Title Section */}
        <div className="supplier-header">
          <div className="supplier-title">
            <h1 className="supplier-name">{supplierName || "Unnamed Supplier"}</h1>
            <span className={`status-badge ${status?.toLowerCase()}`}>
              {status === "Active" ? "✅" : "❌"} {status || "N/A"}
            </span>
          </div>
          <div className="supplier-balance">
            <span className="balance-label">Account Balance</span>
            <span className="balance-amount">${(accountBalance ?? 0).toFixed(2)}</span>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📦</div>
            <div className="stat-content">
              <h3>{totalProducts}</h3>
              <p>Products Supplied</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <h3>{totalQuantitySupplied}</h3>
              <p>Total Quantity</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">📈</div>
            <div className="stat-content">
              <h3>{avgQuantityPerProduct}</h3>
              <p>Avg Per Product</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">💳</div>
            <div className="stat-content">
              <h3>{paymentTerms || 'N/A'}</h3>
              <p>Payment Terms</p>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="info-section">
          <h2 className="section-title">📞 Contact Information</h2>
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">Contact Person:</span>
              <span className="info-value">{contactPerson || "N/A"}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Email:</span>
              <span className="info-value">
                {email ? <a href={`mailto:${email}`}>{email}</a> : "N/A"}
              </span>
            </div>
            <div className="info-item">
              <span className="info-label">Phone:</span>
              <span className="info-value">
                {phoneNumber ? <a href={`tel:${phoneNumber}`}>{phoneNumber}</a> : "N/A"}
              </span>
            </div>
            <div className="info-item">
              <span className="info-label">Address:</span>
              <span className="info-value">{address || "N/A"}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Product Type:</span>
              <span className="info-value">{productType || "N/A"}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Payment Terms:</span>
              <span className="info-value">{paymentTerms || "N/A"}</span>
            </div>
          </div>
        </div>

        {/* Products Supplied */}
        <div className="info-section">
          <h2 className="section-title">📦 Products Supplied</h2>
          {productsSupplied.length > 0 ? (
            <div className="products-table-container">
              <table className="products-table">
                <thead>
                  <tr>
                    <th>Product Name</th>
                    <th>Quantity Supplied</th>
                    <th>Last Supplied</th>
                  </tr>
                </thead>
                <tbody>
                  {productsSupplied.map((product, index) => (
                    <tr key={index}>
                      <td className="product-name">{product.productName}</td>
                      <td className="quantity">{product.quantitySupplied || 0}</td>
                      <td className="date">
                        {product.lastSupplied 
                          ? new Date(product.lastSupplied).toLocaleDateString()
                          : 'N/A'
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="no-data">No products supplied yet.</p>
          )}
        </div>

        {/* Charts Section */}
        {chartData.length > 0 && (
          <div className="charts-container">
            <div className="chart-card">
              <h3>📊 Quantity by Product</h3>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0e6df"/>
                  <XAxis dataKey="product" stroke="#6b4c3b" angle={-45} textAnchor="end" height={100} />
                  <YAxis stroke="#6b4c3b"/>
                  <Tooltip />
                  <Line type="monotone" dataKey="quantity" stroke="#e27d60" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {productDistribution.length > 0 && (
              <div className="chart-card">
                <h3>🥧 Product Distribution</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie 
                      data={productDistribution} 
                      dataKey="value" 
                      nameKey="name" 
                      outerRadius={80} 
                      label={(entry) => `${entry.name}: ${entry.value}`}
                    >
                      {productDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        )}

        {/* Notes Section */}
        {notes && (
          <div className="info-section">
            <h2 className="section-title">📝 Notes</h2>
            <div className="notes-content">
              {notes}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="action-buttons">
          <button 
            className="action-btn primary"
            onClick={() => navigate(`/supplier-dashboard`)}
          >
            📊 View All Suppliers
          </button>
          <button 
            className="action-btn secondary"
            onClick={() => window.open(`mailto:${email}`, '_blank')}
            disabled={!email}
          >
            ✉️ Send Email
          </button>
          <button 
            className="action-btn secondary"
            onClick={() => window.open(`tel:${phoneNumber}`, '_blank')}
            disabled={!phoneNumber}
          >
            📞 Call Now
          </button>
        </div>
      </div>
    </div>
  );
}

export default SupplierProfileDetailsCafe;