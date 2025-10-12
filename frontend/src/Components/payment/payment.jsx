import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import './payment.css';

import CheckoutForm from "./Checkout_Form";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";

const stripePromise = loadStripe("pk_test_51SGh1JFiIfegchKsn5h2PSJYVJ46Gd4ueuBrEIKbgqeMEYhFCQeUxQSBp8Za5bUsGH4fxjgNBaezfNeDFfCnVGzQ00QRbsHlOI");


const Payment = ({setHoldId,holdId,
  setCartItems,
  setDiscount,
  setCoupon,
  setOrderType,
  setTableNumber,}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [order, setOrder] = useState(location.state?.orderData || {});
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState(order.paymentMethod || "Cash");
  const [notes, setNotes] = useState(order.notes || "");
  const [customer, setCustomer] = useState(location.state.customer || "");
  const [customerEmail, setCustomerEmail] = useState(location?.state?.customer?.Cemail || "");
  const [loading, setLoading] = useState(false);

  const subtotal = order.subtotal || 0;
  const tax = order.tax || 0;
  const discount = order.discount || 0;
  const total = order.totalAmount || 0;
console.log(customerEmail);


  // Quick amount buttons
  const handleQuickAmount = (value) => {
    setAmount(value.toString());
  };

  // Calculate change
  const calculateChange = () => {
    const amountPaid = parseFloat(amount) || 0;
    return Math.max(0, amountPaid - total);
  };

  // const handlePay = async () => {
  //   if (!customerEmail || customerEmail.trim() === "") {
  //     alert("⚠️ Customer email is required!");
  //     return;
  //   }

  //   const amountPaid = parseFloat(amount);
  //   if (isNaN(amountPaid) || amountPaid < total) {
  //     alert("⚠️ Amount is insufficient!");
  //     return;
  //   }

  //   setLoading(true);

  //   const updatedOrder = {
  //     ...order,
  //     paymentMethod: method,
  //     amountPaid,
  //     changeDue: amountPaid - total,
  //     status: "Paid",
  //     notes,
  //   };

  //   const payload = {
  //     ...updatedOrder,
  //     email: customerEmail,
  //   };

  //   try {
  //     // Save the payment/billing
  //     const response = await axios.post("http://localhost:5000/billing", payload);
      
  //     // Delete held order if holdId exists
  //     if (holdId) {
  //       await axios.delete(`http://localhost:5000/hold-orders/${holdId}`);
  //       setHoldId(null);
  //     }
      
  //     setCartItems([]);
  //     setDiscount(0);
  //     setCoupon(null);
  //     setOrderType("Takeaway");
  //     setTableNumber("");
      
  //     alert("✅ Payment successful! Order completed.");
  //     navigate("/home");
  //   } catch (err) {
  //     console.error(err);
  //     alert("❌ Failed to save order!");
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  return (
    <div className="payment-container">
      {/* Left Side - Payment Details */}
      <div className="payment-left">
        <div className="section-header">
          <h2>💳 Payment Details</h2>
          <span className="order-badge">{order.orderType}</span>
        </div>

        {/* Order Information Card */}
        <div className="info-card">
          <h3>📋 Order Information</h3>
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">📅 Date</span>
              <span className="info-value">{new Date(order.date).toLocaleDateString()}</span>
            </div>
            <div className="info-item">
              <span className="info-label">👤 Cashier</span>
              <span className="info-value">{order.cashierId}</span>
            </div>
            <div className="info-item">
              <span className="info-label">🍽️ Type</span>
              <span className="info-value">{order.orderType}</span>
            </div>
            {order.orderType === "Dine-In" && (
              <div className="info-item">
                <span className="info-label">🪑 Table</span>
                <span className="info-value">{order.tableNumber}</span>
              </div>
            )}
          </div>
        </div>

        {/* Payment Method Selection */}
        <div className="payment-method-card">
          <h3>💰 Select Payment Method</h3>
          <div className="payment-methods">
            <button
              className={`method-btn ${method === "Cash" ? "active" : ""}`}
              onClick={() => setMethod("Cash")}
            >
              <span className="method-icon">💵</span>
              <span>Cash</span>
            </button>
            <button
              className={`method-btn ${method === "Card" ? "active" : ""}`}
              onClick={() => setMethod("Card")}
            >
              <span className="method-icon">💳</span>
              <span>Card</span>
            </button>
            <button
              className={`method-btn ${method === "UPI" ? "active" : ""}`}
              onClick={() => setMethod("UPI")}
            >
              <span className="method-icon">📱</span>
              <span>UPI</span>
            </button>
          </div>
        </div>

        {/* Amount Input */}
        <div className="amount-card">
          <h3>💵 Amount Received</h3>
          <div className="amount-input-group">
            <span className="currency-symbol">$</span>
            <input
              type="number"
              className="amount-input"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          {/* Quick Amount Buttons */}
          <div className="quick-amounts">
            <button onClick={() => handleQuickAmount(total)} className="quick-btn">
              Exact Amount
            </button>
            <button onClick={() => handleQuickAmount(Math.ceil(total / 10) * 10)} className="quick-btn">
              ${Math.ceil(total / 10) * 10}
            </button>
            <button onClick={() => handleQuickAmount(Math.ceil(total / 20) * 20)} className="quick-btn">
              ${Math.ceil(total / 20) * 20}
            </button>
            <button onClick={() => handleQuickAmount(Math.ceil(total / 50) * 50)} className="quick-btn">
              ${Math.ceil(total / 50) * 50}
            </button>
          </div>

          {/* Change Display */}
          {amount && parseFloat(amount) >= total && (
            <div className="change-display">
              <span className="change-label">Change to Return:</span>
              <span className="change-amount">${calculateChange().toFixed(2)}</span>
            </div>
          )}
        </div>

        {/* Customer Email */}
        <div className="email-card">
          <h3>📧 Customer Email</h3>
          <input
            type="email"
            className="email-input"
            placeholder="customer@example.com"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
          />
        </div>

        {/* Notes */}
        <div className="notes-card">
          <h3>📝 Order Notes (Optional)</h3>
          <textarea
            className="notes-textarea"
            placeholder="Add any special instructions or notes..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows="3"
          />
        </div>

        {/* Action Buttons */}
        <div className="action-buttons">
          <button className="cancel-button" onClick={() => navigate("/home")}>
            ❌ Cancel
          </button>
          {/* <button 
            className="pay-button" 
            onClick={handlePay}
            disabled={loading}
          >
            {loading ? "Processing..." : `✅ Complete Payment - $${total.toFixed(2)}`}
          </button> */}
          <Elements stripe={stripePromise}>
        <CheckoutForm
          order={order}
          total={total}
          method={method}
          amount={amount}
          customerEmail={customerEmail}
          holdId={holdId}
          setHoldId={setHoldId}
          setCartItems={setCartItems}
          setDiscount={setDiscount}
          setCoupon={setCoupon}
          setOrderType={setOrderType}
          setTableNumber={setTableNumber}
          notes={notes}
        />
      </Elements>
        </div>
      </div>

      {/* Right Side - Order Summary */}
      <div className="payment-right">
        <div className="section-header">
          <h2>🛒 Order Summary</h2>
          <span className="items-count">{order.items?.length || 0} Items</span>
        </div>

        {/* Cart Items List */}
        <div className="cart-items-list">
          {order.items?.map((item, idx) => (
            <div key={idx} className="cart-item-card">
              <div className="item-info">
                <h4 className="item-name">{item.itemName}</h4>
                <p className="item-details">
                  {item.quantity} × ${item.unitPrice.toFixed(2)}
                </p>
              </div>
              <div className="item-total">
                ${item.lineTotal.toFixed(2)}
              </div>
            </div>
          ))}
        </div>

        {/* Summary Breakdown */}
        <div className="summary-breakdown">
          <div className="summary-row">
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Tax (10%)</span>
            <span>${tax.toFixed(2)}</span>
          </div>
          {discount > 0 && (
            <div className="summary-row discount-row">
              <span>Discount</span>
              <span>-${discount.toFixed(2)}</span>
            </div>
          )}
          <div className="summary-divider"></div>
          <div className="summary-row total-row">
            <span>Total Amount</span>
            <span className="total-amount">${total.toFixed(2)}</span>
          </div>
        </div>

        {/* Payment Status */}
        <div className="payment-status">
          {!amount || parseFloat(amount) < total ? (
            <div className="status-pending">
              ⏳ Waiting for payment...
            </div>
          ) : (
            <div className="status-ready">
              ✅ Ready to complete
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Payment;
