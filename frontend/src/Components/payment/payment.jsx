import React, { useState } from "react";
import "./Payment.css";

const Payment = () => {
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("Cash");
  const [orderNote, setOrderNote] = useState("");
  const [cart, setCart] = useState([
    { id: 1, name: "Cheese Burger", price: 120, qty: 1, image: "cheese-burger.jpg" },
    { id: 2, name: "Chicken Burger", price: 220, qty: 1, image: "chicken-burger.jpg" },
  ]);
  const [discount, setDiscount] = useState(0);
  const [coupon, setCoupon] = useState("");

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const tax = subtotal * 0.1; // 10% tax
  const total = subtotal + tax - discount;

  const handleKeypad = (value) => {
    if (value === "clear") {
      setAmount("");
    } else if (value === "back") {
      setAmount(amount.slice(0, -1));
    } else {
      setAmount(amount + value);
    }
  };

  const applyCoupon = () => {
    if (coupon === "DISCOUNT10") {
      setDiscount(subtotal * 0.1);
    } else {
      setDiscount(0);
    }
  };

  return (
    <div className="payment-container">
      {/* Left Side */}
      <div className="payment-left">
        <div className="amount-method">
          <input
            type="text"
            placeholder="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <select value={method} onChange={(e) => setMethod(e.target.value)}>
            <option value="Cash">Cash</option>
            <option value="Card">Card</option>
            <option value="UPI">UPI</option>
          </select>
        </div>

        <button className="btn-primary">Add Another Payment Method</button>

        <textarea
          placeholder="Add Order Note"
          value={orderNote}
          onChange={(e) => setOrderNote(e.target.value)}
        />

        <div className="keypad">
          <div className="keypad-row">
            <button onClick={() => handleKeypad("374")}>$374.00</button>
            <button onClick={() => handleKeypad("375")}>$375.00</button>
            <button onClick={() => handleKeypad("380")}>$380.00</button>
            <button onClick={() => handleKeypad("390")}>$390.00</button>
          </div>
          <div className="keypad-grid">
            {["1","2","3","clear","4","5","6","back","7","8","9","Pay","0",".","00","Cancel"].map((key) => (
              <button
                key={key}
                className={key === "Pay" ? "pay-btn" : key === "Cancel" ? "cancel-btn" : ""}
                onClick={() => {
                  if (key === "clear") handleKeypad("clear");
                  else if (key === "back") handleKeypad("back");
                  else if (key === "Pay") alert("Payment Successful!");
                  else if (key === "Cancel") setAmount("");
                  else handleKeypad(key);
                }}
              >
                {key}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Side */}
      <div className="payment-right">
        <h3>Cart Items</h3>
        <div className="cart-list">
          {cart.map((item) => (
            <div key={item.id} className="cart-item">
              <img src={require(`../assets/images/${item.image}`)} alt={item.name} />
              <div>
                <p>{item.name}</p>
                <span>${item.price} x {item.qty}</span>
              </div>
              <span>${item.price * item.qty}</span>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <p>Subtotal: <span>${subtotal.toFixed(2)}</span></p>
          <p>Tax: <span>${tax.toFixed(2)}</span></p>
          <p>Discount: <span>${discount.toFixed(2)}</span></p>
          <p>Total: <b>${total.toFixed(2)}</b></p>
        </div>

        <div className="actions">
          <input
            type="text"
            placeholder="Enter Coupon"
            value={coupon}
            onChange={(e) => setCoupon(e.target.value)}
          />
          <button onClick={applyCoupon}>Apply</button>
          <button className="hold-btn">Hold Order</button>
        </div>

        <button className="proceed-btn">Proceed to Pay ${total.toFixed(2)}</button>
      </div>
    </div>
  );
};

export default Payment;
