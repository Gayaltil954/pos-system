import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./SupplierCreate.css";

const AddSupplier = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // Generate unique Product ID
  const generateProductId = () => `PROD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  // Initial products state
  const [products, setProducts] = useState([
    {
      productId: generateProductId(),
      productName: "",
      quantitySupplied: "",
      unitPrice: "",
      totalAmount: "0.00",
      supplyDate: "",
    },
  ]);

  // Add new product
  const handleAddProduct = () => {
    setProducts([
      ...products,
      {
        productId: generateProductId(),
        productName: "",
        quantitySupplied: "",
        unitPrice: "",
        totalAmount: "0.00",
        supplyDate: "",
      },
    ]);
  };

  // Delete product
  const handleDeleteProduct = (index) => {
    const updated = [...products];
    updated.splice(index, 1);
    setProducts(updated);
  };

  // Update product field and totalAmount
  const handleChange = (index, field, value) => {
    const updated = [...products];
    updated[index][field] = value;

    if (field === "quantitySupplied" || field === "unitPrice") {
      const qty = parseFloat(updated[index].quantitySupplied) || 0;
      const price = parseFloat(updated[index].unitPrice) || 0;
      updated[index].totalAmount = (qty * price).toFixed(2);
    }

    setProducts(updated);
  };

  // Create supplier API call
  const createSupplier = async (supplierData) => {
    try {
      const response = await fetch("http://localhost:5000/suppliers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(supplierData),
      });
      const result = await response.json();
      if (response.ok) return result.supplier;
      else {
        console.error("❌ Error:", result.message);
        return null;
      }
    } catch (err) {
      console.error("❌ Server error:", err);
      return null;
    }
  };

  // Submit form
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
          productId: generateProductId(),
          productName: "",
          quantitySupplied: "",
          unitPrice: "",
          totalAmount: "0.00",
          supplyDate: "",
        },
      ]);
      navigate("/supplier-read");
    } else {
      alert("❌ Failed to add supplier.");
    }

    setLoading(false);
  };

  return (
    <div className="light-supCreate-container">
      <header className="light-supCreate-header">
        <h1>Add New Supplier</h1>
      </header>
      <div className="light-supCreate-card">
        <form onSubmit={handleSubmit}>
          

          {/* Supplier Info */}
          <div className="supCreate-form-group">
            <label>Supplier Name</label>
            <input type="text" name="supplierName" placeholder="e.g., Coffee Beans Ltd." required />
          </div>

          <div className="supCreate-form-group">
            <label>Primary Contact</label>
            <input type="text" name="contactPerson" placeholder="John Doe" required />
          </div>

          <div className="supCreate-form-group">
            <label>Phone Number</label>
            <input type="tel" name="phoneNumber" placeholder="+94 77 123 4567" required />
          </div>

          <div className="supCreate-form-group">
            <label>Email</label>
            <input type="email" name="email" placeholder="example@email.com" required />
          </div>

          <div className="supCreate-form-group">
            <label>Address</label>
            <textarea name="address" placeholder="Supplier address" required />
          </div>

          {/* Products */}
          <div className="supCreate-form-group">
            <label>Products Supplied</label>
            {products.map((product, index) => (
              <div key={index} className="product-mini-card">
                <input type="text" value={product.productId} readOnly />
                <input type="text" placeholder="Product Name" value={product.productName} onChange={(e) => handleChange(index, "productName", e.target.value)} required />
                <input type="number" placeholder="Qty" value={product.quantitySupplied} onChange={(e) => handleChange(index, "quantitySupplied", e.target.value)} required />
                <input type="number" step="0.01" placeholder="Unit Price" value={product.unitPrice} onChange={(e) => handleChange(index, "unitPrice", e.target.value)} required />
                <input type="number" step="0.01" value={product.totalAmount} readOnly />
                <input type="date" value={product.supplyDate} onChange={(e) => handleChange(index, "supplyDate", e.target.value)} required />
                <button type="button" className="supCreate-delete-product" onClick={() => handleDeleteProduct(index)}>🗑️</button>
              </div>
            ))}
            <button type="button" className="supCreate-add-product" onClick={handleAddProduct}>+ Add Another Product</button>
          </div>

          {/* Payment & Status */}
          <div className="supCreate-form-group">
            <label>Payment Terms</label>
            <input type="text" name="paymentTerms" placeholder="e.g., 30 days" required />
          </div>

          <div className="supCreate-form-group">
            <label>Account Balance</label>
            <input type="number" name="accountBalance" step="0.01" placeholder="0.00" required />
          </div>

          <div className="supCreate-form-group">
            <label>Status</label>
            <select name="status" required>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div className="supCreate-form-group">
            <label>Notes</label>
            <textarea name="notes" placeholder="Optional notes" />
          </div>

          {/* Buttons */}
          <button type="submit" disabled={loading}>
            {loading ? "Adding..." : "Add Supplier"}
          </button>
          <button type="button" className="SupplierCreate-buttonSecondary" disabled={loading} onClick={() => navigate("/supplier-read")}>
            {loading ? "Loading..." : "View Suppliers"}
          </button>
          

        </form>
      </div>
    </div>
  );
};

export default AddSupplier;