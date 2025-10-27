// frontend/src/Components/Cart.jsx
import React, { useState, useEffect } from "react";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Cart.css";

const Cart = ({
  cartItems,
  setCartItems,
  onRemoveFromCart,
  onUpdateQuantity,
  discount,
  setDiscount,
  coupon,
  setCoupon,
  orderType,
  setOrderType,
  tableNumber,
  setTableNumber,
}) => {
  const navigate = useNavigate();

  const cashierId = "EMP-2002";
  const orderId = `BILL-${String(Math.floor(Math.random() * 9999)).padStart(4, "0")}`;
  const currentDate = new Date().toISOString();

  // Loyalty-related states
  const [phone, setPhone] = useState("");
  const [customer, setCustomer] = useState(null);
  const [redeemedPoints, setRedeemedPoints] = useState(0);
  
  // Table management states
  const [availableTables, setAvailableTables] = useState([]);
  const [loadingTables, setLoadingTables] = useState(false);

  // Calculate totals
  const subtotal = cartItems.reduce((acc, item) => acc + item.price * (item.qty || 1), 0);
  const couponDiscount = coupon === "SAVE10" ? subtotal * 0.1 : 0;
  const loyaltyDiscount = redeemedPoints;
  const finalTotal = subtotal - couponDiscount - discount - loyaltyDiscount;

  // Fetch available tables when Dine-In is selected
  useEffect(() => {
    if (orderType === "Dine-In") {
      fetchAvailableTables();
    }
  }, [orderType]);

  const fetchAvailableTables = async () => {
    setLoadingTables(true);
    try {
      const response = await axios.get("http://localhost:5000/tables");
      // Filter only available tables
      const available = response.data.filter(table => table.status === "available");
      setAvailableTables(available);
      console.log("✅ Available tables loaded:", available.length);
    } catch (error) {
      console.error("Error fetching tables:", error);
      alert("Failed to load available tables. You can still enter table number manually.");
    } finally {
      setLoadingTables(false);
    }
  };

  // --- Coupon handler ---
  const handleCoupon = () => {
    const code = prompt("Enter Coupon Code (e.g. SAVE10 for 10% off):");
    if (code && code.toUpperCase() === "SAVE10") setCoupon("SAVE10");
    else {
      alert("Invalid coupon code!");
      setCoupon(null);
    }
  };

  // --- Manual discount ---
  const handleDiscount = () => {
    const value = prompt("Enter discount amount:");
    const amount = parseFloat(value);
    if (!isNaN(amount) && amount > 0) setDiscount(amount);
    else alert("Invalid discount value!");
  };

  // --- Hold Order ---
  const handleHoldOrder = async () => {
    if (cartItems.length === 0) {
      alert("Cart is empty! Cannot hold order.");
      return;
    }

    const holdOrderData = {
      date: currentDate,
      cashierId,
      orderType,
      tableNumber: orderType === "Dine-In" ? tableNumber : null,
      items: cartItems.map(item => ({
        name: item.name,
        qty: item.qty || 1,
        price: item.price
      })),
    };

    try {
      await fetch("http://localhost:5000/hold-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(holdOrderData),
      });

      setCartItems([]);
      setOrderType("Takeaway");
      setTableNumber("");
      setDiscount(0);
      setCoupon(null);
      alert("Order held successfully!");
    } catch (err) {
      console.error("Error holding order:", err);
      alert("Failed to hold order.");
    }
  };

  // --- Search Customer ---
  const handleSearchCustomer = async () => {
    if (!phone) {
      alert("Enter a phone number!");
      return;
    }

    try {
      const res = await axios.post("http://localhost:5000/customers/cusSearch", { Cphone: phone });
      setCustomer(res.data.customer);
      alert(`Customer found: ${res.data.customer.Cname}, Points: ${res.data.customer.loyaltyPoints}`);
    } catch (err) {
      console.error(err);
      alert("Customer not found!");
      setCustomer(null);
    }
  };

  // --- Redeem Points ---
  const handleRedeemPoints = () => {
    if (!customer) {
      alert("Search customer first!");
      return;
    }
    if (customer.loyaltyPoints <= 0) {
      alert("No points available!");
      return;
    }

    const redeem = prompt(`Enter points to redeem (Max: ${customer.loyaltyPoints}):`);
    const value = parseInt(redeem);

    if (!isNaN(value) && value > 0 && value <= customer.loyaltyPoints) {
      setRedeemedPoints(value);
    } else {
      alert("Invalid points value!");
    }
  };

  // --- Generate Invoice ---
  const handleGenerateInvoice = () => {
    if (cartItems.length === 0) {
      alert("No items in cart to generate invoice.");
      return;
    }

    const doc = new jsPDF();

    doc.text("Invoice", 14, 20);
    doc.text(`Order ID: ${orderId}`, 14, 30);
    doc.text(`Date: ${currentDate}`, 14, 40);

    if (customer) {
      doc.text(`Customer Name: ${customer.Cname}`, 14, 60);
      doc.text(`Phone: ${customer.Cphone}`, 14, 70);
      doc.text(`Loyalty Points: ${customer.loyaltyPoints}`, 14, 80);
    } else {
      doc.text("Customer: N/A", 14, 50);
    }

    const startY = customer ? 90 : 60;
    doc.text(`Cashier ID: ${cashierId}`, 14, startY);
    doc.text(`Order Type: ${orderType}`, 14, startY + 10);
    if (orderType === "Dine-In") {
      doc.text(`Table Number: ${tableNumber || "N/A"}`, 14, startY + 20);
    }

    const tableData = cartItems.map((item, idx) => [
      idx + 1,
      item.name,
      item.qty || 1,
      `$${item.price.toFixed(2)}`,
      `$${((item.qty || 1) * item.price).toFixed(2)}`,
    ]);

    doc.autoTable({
      head: [["#", "Item", "Qty", "Unit Price", "Total"]],
      body: tableData,
      startY: customer ? 120 : 90,
    });

    const y = doc.lastAutoTable.finalY + 10;
    doc.text(`Subtotal: $${subtotal.toFixed(2)}`, 14, y);
    doc.text(`Coupon Discount: -$${couponDiscount.toFixed(2)}`, 14, y + 10);
    doc.text(`Manual Discount: -$${discount.toFixed(2)}`, 14, y + 20);
    doc.text(`Loyalty Redeemed: -$${redeemedPoints.toFixed(2)}`, 14, y + 30);
    doc.text(`Total: $${finalTotal.toFixed(2)}`, 14, y + 40);

    doc.save(`${orderId}.pdf`);
  };

  // --- Proceed to Payment ---
  const handleProceed = () => {
    if (cartItems.length === 0) {
      alert("No items in cart!");
      return;
    }

    const orderData = {
      date: currentDate,
      cashierId,
      orderType,
      tableNumber: orderType === "Dine-In" ? tableNumber : null,
      items: cartItems.map((item, idx) => ({
        itemId: item.code || `ITEM-${idx + 1}`,
        itemName: item.name,
        quantity: item.qty || 1,
        unitPrice: item.price,
        lineTotal: item.price * (item.qty || 1),
      })),
      subtotal,
      discount: discount + loyaltyDiscount,
      tax: subtotal * 0.1,
      totalAmount: finalTotal + subtotal * 0.1,
      paymentMethod: "Cash",
      amountPaid: 0,
      changeDue: 0,
      customerId: customer ? customer._id : null,
      status: "Pending",
      redeemedPoints,
    };
   
    
    navigate("/payment", { state: { orderData, customer } });
  };

  return (
    <aside className="cart">
      <h3>🛒 Cart Items</h3>
      <ul className="cart-list">
        {cartItems.map((item, idx) => (
          <li key={idx} className="cart-item">
            <div className="item-details">
              <span className="item-name">{item.name}</span>
              <span className="item-price">${(item.price * (item.qty || 1)).toFixed(2)}</span>
            </div>
            <div className="item-controls">
              <button
                className="qty-btn decrease-btn"
                onClick={() => onUpdateQuantity(idx, (item.qty || 1) - 1)}
              >
                −
              </button>
              <input
                type="number"
                className="qty-input"
                value={item.qty || 1}
                min="1"
                onChange={(e) => {
                  const newQty = parseInt(e.target.value);
                  if (!isNaN(newQty) && newQty > 0) onUpdateQuantity(idx, newQty);
                }}
              />
              <button
                className="qty-btn increase-btn"
                onClick={() => onUpdateQuantity(idx, (item.qty || 1) + 1)}
              >
                +
              </button>
              <button className="remove-btn" onClick={() => onRemoveFromCart(idx)}>
                ❌
              </button>
            </div>
          </li>
        ))}
      </ul>

      {/* 🔹 Loyalty Section */}
      <div className="customer-search">
        <input
          type="text"
          placeholder="Enter Phone Number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <button onClick={handleSearchCustomer}>Search Customer</button>
        {customer && (
          <p>
            <strong>{customer.Cname}</strong> (Points: {customer.loyaltyPoints})
          </p>
        )}
      </div>

      {customer && (
        <div className="redeem-section">
          <button onClick={handleRedeemPoints}>Redeem Points</button>
          {redeemedPoints > 0 && <p>Redeemed: {redeemedPoints} points</p>}
        </div>
      )}

      <div className="order-info">
        <p><strong>Date:</strong> {currentDate}</p>
        <p><strong>Cashier ID:</strong> {cashierId}</p>
        <div className="order-type">
          <label>
            <input
              type="radio"
              value="Takeaway"
              checked={orderType === "Takeaway"}
              onChange={(e) => setOrderType(e.target.value)}
            />
            Takeaway
          </label>
          <label>
            <input
              type="radio"
              value="Dine-In"
              checked={orderType === "Dine-In"}
              onChange={(e) => setOrderType(e.target.value)}
            />
            Dine-In
          </label>
        </div>

        {orderType === "Dine-In" && (
          <div className="table-selection">
            {loadingTables ? (
              <p className="loading-text">Loading available tables...</p>
            ) : availableTables.length > 0 ? (
              <select
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                className="table-select"
              >
                <option value="">Select Available Table</option>
                {availableTables.map((table) => (
                  <option key={table._id} value={table.tableNumber}>
                    Table {table.tableNumber} (Capacity: {table.capacity})
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                placeholder="Enter Table Number (No tables available)"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                className="table-input"
              />
            )}
            <button 
              className="refresh-tables-btn" 
              onClick={fetchAvailableTables}
              title="Refresh available tables"
            >
              🔄
            </button>
          </div>
        )}
      </div>

      <div className="cart-summary">
        <p>Subtotal: ${subtotal.toFixed(2)}</p>
        <p>Coupon Discount: -${couponDiscount.toFixed(2)}</p>
        <p>Manual Discount: -${discount.toFixed(2)}</p>
        <p>Loyalty Discount: -${loyaltyDiscount.toFixed(2)}</p>
        <p><strong>Total: ${finalTotal.toFixed(2)}</strong></p>
        <p>Applied Coupon: {coupon ? coupon : "N/A"}</p>
      </div>

      <div className="cart-actions">
        <button className="coupon-btn" onClick={handleCoupon}>Coupon</button>
        <button className="discount-btn" onClick={handleDiscount}>Discount</button>
        <button className="hold-btn" onClick={handleHoldOrder}>Hold Order</button>
      </div>

      <button className="invoice-btn" onClick={handleGenerateInvoice}>Generate Invoice</button>
      <button className="pay-btn" onClick={handleProceed}>
        Proceed to Pay (${finalTotal.toFixed(2)})
      </button>
    </aside>
  );
};

export default Cart;
