import React, { useState } from "react";
import "./SupplierCreate.css";
import { useNavigate } from "react-router-dom";


const AddSupplier = () => {
  const [products, setProducts] = useState([
    {
      productId: "",
      productName: "",
      quantitySupplied: "",
      unitPrice: "",
      totalAmount: "",
      supplyDate: "",
    },
  ]);

  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const handleAddProduct = () => {
    setProducts([
      ...products,
      {
        productId: "",
        productName: "",
        quantitySupplied: "",
        unitPrice: "",
        totalAmount: "",
        supplyDate: "",
      },
    ]);
  };

  const handleDeleteProduct = (index) => {
    const updated = [...products];
    updated.splice(index, 1);
    setProducts(updated);
  };

  const handleChange = (index, field, value) => {
    const updated = [...products];
    updated[index][field] = value;
    setProducts(updated);
  };

  const createSupplier = async (supplierData) => {
    try {
      const response = await fetch("http://localhost:5000/suppliers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(supplierData),
      });
      const result = await response.json();
      if (response.ok) {
        console.log("✅ Supplier created:", result.supplier);
        return result.supplier;
      } else {
        console.error("❌ Error:", result.message);
        return null;
      }
    } catch (err) {
      console.error("❌ Server error:", err);
      return null;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const supplierData = {
      supplierName: e.target.supplierName.value,
      contactPerson: e.target.contactPerson.value,
      phoneNumber: e.target.phoneNumber.value,
      email: e.target.email.value,
      address: e.target.address.value,
      productsSupplied: products,
      paymentTerms: e.target.paymentTerms.value,
      accountBalance: parseFloat(e.target.accountBalance.value),
      status: e.target.status.value,
      notes: e.target.notes.value,
    };

    const createdSupplier = await createSupplier(supplierData);

    if (createdSupplier) {
      alert("✅ Supplier added successfully!");
      e.target.reset();
      setProducts([
        {
          productId: "",
          productName: "",
          quantitySupplied: "",
          unitPrice: "",
          totalAmount: "",
          supplyDate: "",
        },
      ]);
    } else {
      alert("❌ Failed to add supplier.");
    }

    setLoading(false);
  };

  return (
    <div className="SupplierCreate-container">
      <header className="SupplierCreate-header">
        <h1>Add New Supplier</h1>
      </header>
      <div className="SupplierCreate-card">
        <form id="addSupplierForm" onSubmit={handleSubmit}>
          <div className="SupplierCreate-formGroup">
            <label>Supplier Name</label>
            <input type="text" name="supplierName" required />
          </div>

          <div className="SupplierCreate-formGroup">
            <label>Contact Person</label>
            <input type="text" name="contactPerson" required />
          </div>

          <div className="SupplierCreate-formGroup">
            <label>Phone Number</label>
            <input type="tel" name="phoneNumber" required />
          </div>

          <div className="SupplierCreate-formGroup">
            <label>Email</label>
            <input type="email" name="email" required />
          </div>

          <div className="SupplierCreate-formGroup">
            <label>Address</label>
            <textarea name="address" required />
          </div>

          <div className="SupplierCreate-formGroup">
            <label>Products Supplied</label>
            {products.map((product, index) => (
              <div key={index} className="SupplierCreate-productRow">
                <input
                  type="text"
                  placeholder="Product ID"
                  value={product.productId}
                  onChange={(e) => handleChange(index, "productId", e.target.value)}
                  required
                />
                <input
                  type="text"
                  placeholder="Product Name"
                  value={product.productName}
                  onChange={(e) => handleChange(index, "productName", e.target.value)}
                  required
                />
                <input
                  type="number"
                  placeholder="Quantity"
                  value={product.quantitySupplied}
                  onChange={(e) => handleChange(index, "quantitySupplied", e.target.value)}
                  required
                />
                <input
                  type="number"
                  step="0.01"
                  placeholder="Unit Price"
                  value={product.unitPrice}
                  onChange={(e) => handleChange(index, "unitPrice", e.target.value)}
                  required
                />
                <input
                  type="number"
                  step="0.01"
                  placeholder="Total Amount"
                  value={product.totalAmount}
                  onChange={(e) => handleChange(index, "totalAmount", e.target.value)}
                  required
                />
                <input
                  type="date"
                  placeholder="Supply Date"
                  value={product.supplyDate}
                  onChange={(e) => handleChange(index, "supplyDate", e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="SupplierCreate-deleteProduct"
                  onClick={() => handleDeleteProduct(index)}
                >
                  🗑️
                </button>
              </div>
            ))}
            <button type="button" className="SupplierCreate-addProduct" onClick={handleAddProduct}>
              + Add Another Product
            </button>
          </div>

          <div className="SupplierCreate-formGroup">
            <label>Payment Terms</label>
            <input type="text" name="paymentTerms" required />
          </div>

          <div className="SupplierCreate-formGroup">
            <label>Account Balance</label>
            <input type="number" name="accountBalance" step="0.01" required />
          </div>

          <div className="SupplierCreate-formGroup">
            <label>Status</label>
            <select name="status" required>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div className="SupplierCreate-formGroup">
            <label>Notes</label>
            <textarea name="notes" />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? "Adding..." : "Add Supplier"}
          </button>

          <button
  type="button"
  className="SupplierCreate-button SupplierCreate-buttonSecondary"
  disabled={loading}
  onClick={() => navigate("/suppliers/read")}
>
  {loading ? "Loading..." : "View Supplier"}
</button>

          
        </form>
      </div>
    </div>
  );
};

export default AddSupplier;
