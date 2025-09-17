import React, { useState } from "react";
import "./SupplierCreate.css";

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

  const handleSubmit = async (e) => {
    e.preventDefault();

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

    try {
      const response = await fetch("/api/suppliers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(supplierData),
      });

      const result = await response.json();
      if (response.ok) {
        alert("Supplier added successfully!");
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
        alert("Error: " + result.message);
      }
    } catch (err) {
      console.error(err);
      alert("Server error occurred");
    }
  };

  return (
    <div>
      <header className="header">
        <h1>Add new Supplier</h1>
      </header>
      <div className="container">
        <h2>Add New Supplier</h2>
        <form id="addSupplierForm" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="supplierName">Supplier Name</label>
            <input type="text" id="supplierName" name="supplierName" required />
          </div>
          <div className="form-group">
            <label htmlFor="contactPerson">Contact Person</label>
            <input type="text" id="contactPerson" name="contactPerson" required />
          </div>
          <div className="form-group">
            <label htmlFor="phoneNumber">Phone Number</label>
            <input type="tel" id="phoneNumber" name="phoneNumber" required />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input type="email" id="email" name="email" required />
          </div>
          <div className="form-group">
            <label htmlFor="address">Address</label>
            <textarea id="address" name="address" required />
          </div>

          <div className="form-group">
            <label>Products Supplied</label>
            <div id="productsContainer">
              {products.map((product, index) => (
                <div key={index} className="product-row">
                  <div className="form-group">
                    <label>Product ID</label>
                    <input
                      type="text"
                      value={product.productId}
                      onChange={(e) =>
                        handleChange(index, "productId", e.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Product Name</label>
                    <input
                      type="text"
                      value={product.productName}
                      onChange={(e) =>
                        handleChange(index, "productName", e.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Quantity Supplied</label>
                    <input
                      type="number"
                      value={product.quantitySupplied}
                      onChange={(e) =>
                        handleChange(index, "quantitySupplied", e.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Unit Price</label>
                    <input
                      type="number"
                      step="0.01"
                      value={product.unitPrice}
                      onChange={(e) =>
                        handleChange(index, "unitPrice", e.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Total Amount</label>
                    <input
                      type="number"
                      step="0.01"
                      value={product.totalAmount}
                      onChange={(e) =>
                        handleChange(index, "totalAmount", e.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Supply Date</label>
                    <input
                      type="date"
                      value={product.supplyDate}
                      onChange={(e) =>
                        handleChange(index, "supplyDate", e.target.value)
                      }
                      required
                    />
                  </div>
                  <button
                    type="button"
                    className="delete-product"
                    onClick={() => handleDeleteProduct(index)}
                  >
                    <svg viewBox="0 0 24 24" fill="#fff">
                      <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              className="add-product"
              onClick={handleAddProduct}
            >
              Add Another Product
            </button>
          </div>

          <div className="form-group">
            <label htmlFor="paymentTerms">Payment Terms</label>
            <input type="text" id="paymentTerms" name="paymentTerms" required />
          </div>
          <div className="form-group">
            <label htmlFor="accountBalance">Account Balance</label>
            <input
              type="number"
              id="accountBalance"
              name="accountBalance"
              step="0.01"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="status">Status</label>
            <select id="status" name="status" required>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="notes">Notes</label>
            <textarea id="notes" name="notes" />
          </div>
          <button type="submit">Add Supplier</button>
        </form>
      </div>
    </div>
  );
};

export default AddSupplier;
