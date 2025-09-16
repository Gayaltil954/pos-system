import React, { useState } from "react";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { useNavigate } from "react-router-dom";
import "./Cart.css";

const Cart = ({
  cartItems,
  onRemoveFromCart,
  holdCart,
  setHoldCart,
  discount,
  setDiscount,
  coupon,
  setCoupon
}) => {
  const navigate = useNavigate();

  const [orderType, setOrderType] = useState("Takeaway");
  const [tableNumber, setTableNumber] = useState("");
  const [cashierId] = useState("EMP-2002"); // Example cashier ID
  const [orderId] = useState(`BILL-${String(Math.floor(Math.random() * 9999)).padStart(4, "0")}`);
  const [currentDate] = useState(new Date().toISOString());

  const subtotal = cartItems.reduce((acc, item) => acc + item.price, 0);
  const couponDiscount = coupon === "SAVE10" ? subtotal * 0.1 : 0;
  const finalTotal = subtotal - couponDiscount - discount;

  // Coupon
  const handleCoupon = () => {
    const code = prompt("Enter Coupon Code (e.g. SAVE10 for 10% off):");
    if (code && code.toUpperCase() === "SAVE10") {
      setCoupon("SAVE10");
    } else {
      alert("Invalid coupon code!");
      setCoupon(null);
    }
  };

  // Manual Discount
  const handleDiscount = () => {
    const value = prompt("Enter discount amount:");
    const amount = parseFloat(value);
    if (!isNaN(amount) && amount > 0) {
      setDiscount(amount);
    } else {
      alert("Invalid discount value!");
    }
  };

  // Hold Order
  const handleHoldOrder = () => {
    setHoldCart(cartItems);
    alert("Order held! You can restore it.");
  };

  // Restore Order
  const handleRestoreOrder = () => {
    if (holdCart.length > 0) {
      alert("Restored held order!");
    }
  };

  // Generate Invoice
  const handleGenerateInvoice = () => {
    if (cartItems.length === 0) {
      alert("No items in cart to generate invoice.");
      return;
    }

    const doc = new jsPDF();

    doc.text("Invoice", 14, 20);
    doc.text(`Order ID: ${orderId}`, 14, 30);
    doc.text(`Date: ${currentDate}`, 14, 40);
    doc.text(`Cashier ID: ${cashierId}`, 14, 50);
    doc.text(`Order Type: ${orderType}`, 14, 60);
    if (orderType === "Dine-In") {
      doc.text(`Table Number: ${tableNumber || "N/A"}`, 14, 70);
    }

    const tableData = cartItems.map((item, idx) => [
      idx + 1,
      item.name,
      `$${item.price.toFixed(2)}`
    ]);

    doc.autoTable({
      head: [["#", "Item", "Price"]],
      body: tableData,
      startY: orderType === "Dine-In" ? 80 : 70,
    });

    const y = doc.lastAutoTable.finalY + 10;
    doc.text(`Subtotal: $${subtotal.toFixed(2)}`, 14, y);
    doc.text(`Coupon Discount: -$${couponDiscount.toFixed(2)}`, 14, y + 10);
    doc.text(`Manual Discount: -$${discount.toFixed(2)}`, 14, y + 20);
    doc.text(`Total: $${finalTotal > 0 ? finalTotal.toFixed(2) : "0.00"}`, 14, y + 30);

    doc.save(`${orderId}.pdf`);
  };

  // Cart.jsx → Proceed to Payment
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
    discount,
    tax: subtotal * 0.1,
    totalAmount: finalTotal + subtotal * 0.1,
    paymentMethod: "Cash",
    amountPaid: 0,
    changeDue: 0,
    customerId: null,
    status: "Pending",
    notes: "",
  };

  navigate("/payment", { state: { orderData } });
};


  return (
    <aside className="cart">
      <h3>🛒 Cart Items</h3>
      <ul className="cart-list">
        {cartItems.map((item, idx) => (
          <li key={idx} className="cart-item">
            {item.name} - ${item.price}
            <button className="remove-btn" onClick={() => onRemoveFromCart(idx)}>❌</button>
          </li>
        ))}
      </ul>

      {/* Order Info */}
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
          <input
            type="text"
            placeholder="Enter Table Number"
            value={tableNumber}
            onChange={(e) => setTableNumber(e.target.value)}
            className="table-input"
          />
        )}
      </div>

      {/* Cart Summary */}
      <div className="cart-summary">
        <p>Subtotal: ${subtotal.toFixed(2)}</p>
        <p>Coupon Discount: -${couponDiscount.toFixed(2)}</p>
        <p>Manual Discount: -${discount.toFixed(2)}</p>
        <p><strong>Total: ${finalTotal > 0 ? finalTotal.toFixed(2) : "0.00"}</strong></p>
        <p>Applied Coupon: {coupon ? coupon : "N/A"}</p>
      </div>

      {/* Actions */}
      <div className="cart-actions">
        <button className="coupon-btn" onClick={handleCoupon}>Coupon</button>
        <button className="discount-btn" onClick={handleDiscount}>Discount</button>
        <button className="hold-btn" onClick={handleHoldOrder}>Hold Order</button>
      </div>

      {holdCart.length > 0 && (
        <button className="hold-btn" onClick={handleRestoreOrder}>Restore Held Order</button>
      )}

      <button className="invoice-btn" onClick={handleGenerateInvoice}>Generate Invoice</button>
      <button className="pay-btn" onClick={handleProceed}>
        Proceed to Pay (${finalTotal > 0 ? finalTotal.toFixed(2) : "0.00"})
      </button>
    </aside>
  );
};

export default Cart;
