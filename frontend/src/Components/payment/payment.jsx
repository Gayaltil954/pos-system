import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import './Payment.css';

const Payment = () => {
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.orderData || {});
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState(order.paymentMethod || "Cash");
  const [notes, setNotes] = useState(order.notes || "");

  const subtotal = order.subtotal || 0;
  const tax = order.tax || 0;
  const discount = order.discount || 0;
  const total = order.totalAmount || 0;

  const handlePay = async () => {
    const amountPaid = parseFloat(amount);
    if (isNaN(amountPaid) || amountPaid < total) {
      alert("Amount is insufficient!");
      return;
    }

    const updatedOrder = {
      ...order,
      paymentMethod: method,
      amountPaid,
      changeDue: amountPaid - total,
      status: "Paid",
      notes,
    };

    try {
      // POST to backend
      const response = await axios.post("http://localhost:5000/billing", updatedOrder);
      alert("Payment successful and order saved!");
      console.log(response.data);
    } catch (err) {
      console.error(err);
      alert("Failed to save order!");
    }
  };

  return (
    <div className="payment-container">
      <div className="payment-left">
        <h3>Order Info</h3>
        
        <p><strong>Date:</strong> {order.date}</p>
        <p><strong>Cashier ID:</strong> {order.cashierId}</p>
        <p><strong>Order Type:</strong> {order.orderType}</p>
        {order.orderType === "Dine-In" && <p><strong>Table Number:</strong> {order.tableNumber}</p>}
        
        <h3>Payment</h3>
        <input
          type="text"
          placeholder="Enter Amount Paid"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <select value={method} onChange={(e) => setMethod(e.target.value)}>
          <option value="Cash">Cash</option>
          <option value="Card">Card</option>
          <option value="UPI">UPI</option>
        </select>
        <textarea
          placeholder="Order Notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        <button onClick={handlePay} className="pay-btn">
          Proceed to Pay ${total.toFixed(2)}
        </button>
      </div>

      <div className="payment-right">
        <h3>Cart Items</h3>
        <div className="cart-list">
          {order.items?.map((item, idx) => (
            <div key={idx} className="cart-item">
              <p>{item.itemName}</p>
              <span>{item.quantity} x ${item.unitPrice}</span>
              <span>${item.lineTotal}</span>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <p>Subtotal: <span>${subtotal.toFixed(2)}</span></p>
          <p>Tax: <span>${tax.toFixed(2)}</span></p>
          <p>Discount: <span>${discount.toFixed(2)}</span></p>
          <p>Total: <b>${total.toFixed(2)}</b></p>
        </div>
      </div>
    </div>
  );
};

export default Payment;
