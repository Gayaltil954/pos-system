import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./SupplierRead.css";

export default function SupplierRead() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [editRow, setEditRow] = useState(null);
  const [editValues, setEditValues] = useState({});
  const [alert, setAlert] = useState({ show: false, message: "", type: "" });

  const API_URL = "http://localhost:5000/suppliers";

  // ======= Fetch suppliers from backend =======
  const fetchData = async () => {
    try {
      const res = await axios.get(API_URL);
      setData(res.data.suppliers || []);
    } catch (err) {
      console.error("Failed to fetch suppliers:", err);
    }
  };

  useEffect(() => {
    fetchData(); // initial fetch
    const interval = setInterval(fetchData, 3000); // fetch every 3 seconds
    return () => clearInterval(interval);
  }, []);

  // ======= Alert function =======
  const showAlertMessage = (message, type) => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: "", type: "" }), 2000);
  };

  // ======= Edit functions =======
  const handleEdit = (row) => {
    setEditRow(row._id);
    setEditValues({ ...row });
  };

  const handleChange = (field, value) => {
    setEditValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (id) => {
    try {
      const res = await axios.put(`${API_URL}/${id}`, editValues);
      setData((prev) =>
        prev.map((item) => (item._id === id ? res.data.supplier : item))
      );
      setEditRow(null);
      showAlertMessage("✅ Supplier updated successfully!", "success");
    } catch (err) {
      console.error(err);
      showAlertMessage("❌ Failed to update supplier!", "error");
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      setData((prev) => prev.filter((item) => item._id !== id));
      showAlertMessage("🗑️ Supplier deleted successfully!", "error");
    } catch (err) {
      console.error(err);
      showAlertMessage("❌ Failed to delete supplier!", "error");
    }
  };

  return (
    <div className="SupplierRead-card">
      {/* Alerts */}
      {alert.show && (
        <div className={`SupplierRead-popupAlert ${alert.type}`}>
          {alert.message}
        </div>
      )}

      {/* Header + Dashboard Button */}
      <div className="SupplierRead-headerTop">
        <h2>📦 Supplier Records</h2>
        <button
          className="SupplierRead-dashboardBtn"
          onClick={() => navigate("/supplier-dashboard")}
        >
          Go to Dashboard
        </button>
      </div>

      {/* Table */}
      <div className="SupplierRead-tableWrapper">
        <table className="SupplierRead-table">
          <thead>
            <tr>
              <th>Supplier</th>
              <th>Contact</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Payment Terms</th>
              <th>Balance</th>
              <th>Status</th>
              <th>Products</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {data.length > 0 ? (
              data.map((item) => (
                <tr key={item._id}>
                  {/* Supplier Name */}
                  <td>
                    {editRow === item._id ? (
                      <input
                        type="text"
                        value={editValues.supplierName}
                        onChange={(e) =>
                          handleChange("supplierName", e.target.value)
                        }
                      />
                    ) : (
                      <strong>{item.supplierName}</strong>
                    )}
                  </td>

                  {/* Contact Person */}
                  <td>
                    {editRow === item._id ? (
                      <input
                        type="text"
                        value={editValues.contactPerson || ""}
                        onChange={(e) =>
                          handleChange("contactPerson", e.target.value)
                        }
                      />
                    ) : (
                      item.contactPerson
                    )}
                  </td>

                  {/* Phone */}
                  <td>
                    {editRow === item._id ? (
                      <input
                        type="text"
                        value={editValues.phoneNumber}
                        onChange={(e) =>
                          handleChange("phoneNumber", e.target.value)
                        }
                      />
                    ) : (
                      item.phoneNumber
                    )}
                  </td>

                  {/* Email */}
                  <td>
                    {editRow === item._id ? (
                      <input
                        type="email"
                        value={editValues.email}
                        onChange={(e) => handleChange("email", e.target.value)}
                      />
                    ) : (
                      <a href={`mailto:${item.email}`}>{item.email}</a>
                    )}
                  </td>

                  {/* Payment Terms */}
                  <td>
                    {editRow === item._id ? (
                      <input
                        type="text"
                        value={editValues.paymentTerms}
                        onChange={(e) =>
                          handleChange("paymentTerms", e.target.value)
                        }
                      />
                    ) : (
                      item.paymentTerms
                    )}
                  </td>

                  {/* Balance */}
                  <td>
                    {editRow === item._id ? (
                      <input
                        type="number"
                        value={editValues.accountBalance}
                        onChange={(e) =>
                          handleChange("accountBalance", e.target.value)
                        }
                      />
                    ) : (
                      `Rs. ${item.accountBalance?.toFixed(2)}`
                    )}
                  </td>

                  {/* Status */}
                  <td>
                    {editRow === item._id ? (
                      <select
                        value={editValues.status}
                        onChange={(e) => handleChange("status", e.target.value)}
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    ) : (
                      <span
                        className={`SupplierRead-statusBadge ${
                          item.status === "Active" ? "delivered" : "pending"
                        }`}
                      >
                        {item.status}
                      </span>
                    )}
                  </td>

                  {/* Products */}
                  <td>
                    <ul>
                      {item.productsSupplied?.map((p, i) => (
                        <li key={i}>
                          {p.productName} ({p.quantitySupplied} × Rs.
                          {p.unitPrice}) ={" "}
                          <strong>Rs.{p.totalAmount?.toFixed(2)}</strong>
                        </li>
                      ))}
                    </ul>
                  </td>

                  {/* Action */}
                  <td>
                    {editRow === item._id ? (
                      <>
                        <button
                          className="SupplierRead-btn edit"
                          onClick={() => handleSave(item._id)}
                        >
                          ✅ Save
                        </button>
                        <button
                          className="SupplierRead-btn delete"
                          onClick={() => setEditRow(null)}
                        >
                          ❌ Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="SupplierRead-btn edit"
                          onClick={() => handleEdit(item)}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          className="SupplierRead-btn delete"
                          onClick={() => handleDelete(item._id)}
                        >
                          🗑️ Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="9" className="SupplierRead-noData">
                  No suppliers found ☹️
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}