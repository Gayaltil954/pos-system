import React, { useState } from "react";
import "./SupplierRead.css";

const initialData = [
  {
    id: 1,
    supplierName: "Fresh Coffee Co.",
    contactPerson: "John Doe",
    phoneNumber: "0771234567",
    email: "orders@freshcoffee.com",
    address: "123 Coffee Lane, Colombo",
    paymentTerms: "30 Days",
    accountBalance: 2500.5,
    status: "Active",
    notes: "Priority supplier, delivers on time.",
    productsSupplied: [
      {
        productId: "P101",
        productName: "Arabica Coffee Beans",
        quantitySupplied: 500,
        unitPrice: 5,
        totalAmount: 2500,
        supplyDate: "2025-08-25",
      },
    ],
  },
  {
    id: 2,
    supplierName: "DairyBest Ltd",
    contactPerson: "Jane Smith",
    phoneNumber: "0719876543",
    email: "info@dairybest.com",
    address: "456 Milk Road, Kandy",
    paymentTerms: "Cash on Delivery",
    accountBalance: 800.0,
    status: "Inactive",
    notes: "Late deliveries last 3 times.",
    productsSupplied: [
      {
        productId: "P202",
        productName: "Whole Milk",
        quantitySupplied: 400,
        unitPrice: 2,
        totalAmount: 800,
        supplyDate: "2025-08-26",
      },
    ],
  },
  {
    id: 3,
    supplierName: "SugarLand Traders",
    contactPerson: "Michael Lee",
    phoneNumber: "0754561234",
    email: "sales@sugarland.com",
    address: "78 Sweet Street, Galle",
    paymentTerms: "15 Days",
    accountBalance: 1200.0,
    status: "Active",
    notes: "Supplies both brown and white sugar.",
    productsSupplied: [
      {
        productId: "P303",
        productName: "Brown Sugar",
        quantitySupplied: 300,
        unitPrice: 4,
        totalAmount: 1200,
        supplyDate: "2025-08-27",
      },
    ],
  },
  {
    id: 4,
    supplierName: "Bakers Supply House",
    contactPerson: "Sara Perera",
    phoneNumber: "0769873210",
    email: "contact@bakershouse.com",
    address: "90 Baker Street, Negombo",
    paymentTerms: "60 Days",
    accountBalance: 3600,
    status: "Active",
    notes: "Main bakery supplier.",
    productsSupplied: [
      {
        productId: "P404",
        productName: "Croissants",
        quantitySupplied: 1200,
        unitPrice: 3,
        totalAmount: 3600,
        supplyDate: "2025-08-28",
      },
    ],
  },
  {
    id: 5,
    supplierName: "Green Leaf Tea",
    contactPerson: "Amal Fernando",
    phoneNumber: "0725556789",
    email: "tea@greenleaf.com",
    address: "22 Tea Estate, Nuwara Eliya",
    paymentTerms: "45 Days",
    accountBalance: 1800,
    status: "Active",
    notes: "High quality tea leaves.",
    productsSupplied: [
      {
        productId: "P505",
        productName: "Green Tea Leaves",
        quantitySupplied: 600,
        unitPrice: 3,
        totalAmount: 1800,
        supplyDate: "2025-08-29",
      },
    ],
  },
  {
    id: 6,
    supplierName: "Choco Delight",
    contactPerson: "Kevin Silva",
    phoneNumber: "0701239876",
    email: "support@chocodelight.com",
    address: "15 Cocoa Street, Matara",
    paymentTerms: "20 Days",
    accountBalance: 2400,
    status: "Inactive",
    notes: "Pending payment clearance.",
    productsSupplied: [
      {
        productId: "P606",
        productName: "Chocolate Syrup",
        quantitySupplied: 800,
        unitPrice: 3,
        totalAmount: 2400,
        supplyDate: "2025-09-02",
      },
    ],
  },
];

export default function SupplierRead() {
  const [data, setData] = useState(initialData);
  const [editRow, setEditRow] = useState(null);
  const [editValues, setEditValues] = useState({});
  const [alert, setAlert] = useState({ show: false, message: "", type: "" });

  // ✅ Show temporary popup alert
  const showAlertMessage = (message, type) => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: "", type: "" }), 2000);
  };

  const handleEdit = (row) => {
    setEditRow(row.id);
    setEditValues({ ...row });
  };

  const handleChange = (field, value) => {
    setEditValues((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = (id) => {
    setData((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, ...editValues } : item
      )
    );
    setEditRow(null);
    showAlertMessage("✅ Supplier updated successfully!", "success");
  };

  const handleDelete = (id) => {
    setData((prev) => prev.filter((item) => item.id !== id));
    showAlertMessage("🗑️ Supplier deleted successfully!", "error");
  };

  return (
    <div className="inventory-card">
      {/* ✅ Popup Alert */}
      {alert.show && (
        <div className={`popup-alert ${alert.type}`}>
          {alert.message}
        </div>
      )}

      <div className="inventory-header">
        <h2>📦 Supplier Records</h2>
      </div>

      <div className="table-wrapper">
        <table className="inventory-table">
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
                <tr key={item.id}>
                  {/* Supplier Name */}
                  <td>
                    {editRow === item.id ? (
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
                    {editRow === item.id ? (
                      <input
                        type="text"
                        value={editValues.contactPerson}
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
                    {editRow === item.id ? (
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
                    {editRow === item.id ? (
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
                    {editRow === item.id ? (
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
                    {editRow === item.id ? (
                      <input
                        type="number"
                        value={editValues.accountBalance}
                        onChange={(e) =>
                          handleChange("accountBalance", e.target.value)
                        }
                      />
                    ) : (
                      `Rs. ${item.accountBalance.toFixed(2)}`
                    )}
                  </td>
                  {/* Status */}
                  <td>
                    {editRow === item.id ? (
                      <select
                        value={editValues.status}
                        onChange={(e) => handleChange("status", e.target.value)}
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    ) : (
                      <span
                        className={`status-badge ${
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
                      {item.productsSupplied.map((p, i) => (
                        <li key={i}>
                          {p.productName} ({p.quantitySupplied} × Rs.
                          {p.unitPrice}) ={" "}
                          <strong>Rs.{p.totalAmount.toFixed(2)}</strong>
                        </li>
                      ))}
                    </ul>
                  </td>
                  {/* Action */}
                  <td>
                    {editRow === item.id ? (
                      <>
                        <button
                          className="btn-action edit"
                          onClick={() => handleSave(item.id)}
                        >
                          ✅ Save
                        </button>
                        <button
                          className="btn-action delete"
                          onClick={() => setEditRow(null)}
                        >
                          ❌ Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="btn-action edit"
                          onClick={() => handleEdit(item)}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          className="btn-action delete"
                          onClick={() => handleDelete(item.id)}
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
                <td colSpan="9" className="no-data">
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
