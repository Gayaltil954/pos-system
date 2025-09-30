//add customer points and send email

import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import './payment.css';

const Payment = () => {
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.orderData || {});
  const [customer, setCustomer] = useState(location.state?.customer || null); // ✅ new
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
    const earnedPoints = Math.floor(total / 100);
    let updatedCustomer = null;

    if (customer) {
      updatedCustomer = {
        ...customer,
        loyaltyPoints: (customer.loyaltyPoints || 0) + earnedPoints,
      };
    }
    const updatedOrder = {
      ...order,
      paymentMethod: method,
      amountPaid,
      changeDue: amountPaid - total,
      status: "Paid",
      notes,
      customerId: customer ? customer._id : null, // ✅ attach again when saving
      earnedPoints,
    };

    try {
      const response = await axios.post("http://localhost:5000/billing", updatedOrder);
      const billId = response.data.billNumber || new Date().getTime().toString();
      // ✅ If customer exists, update their points in DB
      if (customer) {
        const payload = {
          Cphone: customer.Cphone,
          billId: billId, // check this value
          billTotal: Number(total),
        };
        console.log("AddPoint payload:", payload); // ✅ log payload

        const addPointResponse = await axios.post(
          "http://localhost:5000/customers/addPoint",
          payload
        );
        console.log("AddPoint response:", addPointResponse.data); // ✅ log response
      }

      alert(`Payment successful! Earned ${Math.floor(total / 100)} loyalty points.`);
   




    alert(`Payment successful! Earned ${earnedPoints} loyalty points.`);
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

      {/* ✅ Customer Details */}
      {customer ? (
        <div className="customer-info">
          <p><strong>Customer ID:</strong> {customer._id}</p>
          <p><strong>Name:</strong> {customer.Cname}</p>
          <p><strong>Phone:</strong> {customer.Cphone}</p>
          <p><strong>Email:</strong> {customer.Cemail}</p>
          <p><strong>Loyalty Points:</strong> {customer.loyaltyPoints}</p>
        </div>
      ) : (
        <p><strong>Customer:</strong> N/A</p>
      )}

      <p><strong>Date:</strong> {order.date}</p>
      <p><strong>Cashier ID:</strong> {order.cashierId}</p>
      <p><strong>Order Type:</strong> {order.orderType}</p>
      {order.orderType === "Dine-In" && (
        <p><strong>Table Number:</strong> {order.tableNumber}</p>
      )}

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
