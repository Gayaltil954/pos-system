import React, { useState } from "react";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { useNavigate } from "react-router-dom";
import axios from "axios";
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
  const [cashierId] = useState("EMP-2002");
  const [orderId] = useState(`BILL-${String(Math.floor(Math.random() * 9999)).padStart(4, "0")}`);
  const [currentDate] = useState(new Date().toISOString());

  // 🔹 Customer-related states
  const [phone, setPhone] = useState("");
  const [customer, setCustomer] = useState(null);

  // Loyalty redemption
  const [redeemedPoints, setRedeemedPoints] = useState(0);

  const subtotal = cartItems.reduce((acc, item) => acc + item.price, 0);
  const couponDiscount = coupon === "SAVE10" ? subtotal * 0.1 : 0;

  // 🔹 1 point = $1 redemption (you can change the rule)
  const loyaltyDiscount = redeemedPoints;

  const finalTotal = subtotal - couponDiscount - discount - loyaltyDiscount;

  // Fetch customer by phone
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

  // Redeem loyalty points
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

  // ✅ Customer details
  if (customer) {
   
  doc.text(`Customer Name: ${customer.Cname}`, 14, 60);
    doc.text(`Phone: ${customer.Cphone}`, 14, 70);
    doc.text(`Loyalty Points: ${customer.loyaltyPoints}`, 14, 80);
  } else {
    doc.text("Customer: N/A", 14, 50);
  }

  // ✅ Cashier & Order details (shifted down if customer exists)
  const startY = customer ? 90 : 60;
  doc.text(`Cashier ID: ${cashierId}`, 14, startY);
  doc.text(`Order Type: ${orderType}`, 14, startY + 10);
  if (orderType === "Dine-In") {
    doc.text(`Table Number: ${tableNumber || "N/A"}`, 14, startY + 20);
  }

  // Items Table
  const tableData = cartItems.map((item, idx) => [
    idx + 1,
    item.name,
    `$${item.price.toFixed(2)}`
  ]);

  doc.autoTable({
    head: [["#", "Item", "Price"]],
    body: tableData,
    startY: customer ? 120 : 90,
  });

  // Summary
  const y = doc.lastAutoTable.finalY + 10;
  doc.text(`Subtotal: $${subtotal.toFixed(2)}`, 14, y);
  doc.text(`Coupon Discount: -$${couponDiscount.toFixed(2)}`, 14, y + 10);
  doc.text(`Manual Discount: -$${discount.toFixed(2)}`, 14, y + 20);
  doc.text(`Loyalty Redeemed: -$${redeemedPoints.toFixed(2)}`, 14, y + 30);
  doc.text(
    `Total: $${finalTotal > 0 ? finalTotal.toFixed(2) : "0.00"}`,
    14,
    y + 40
  );

  doc.save(`${orderId}.pdf`);
};

  
  // Proceed to Payment
  const handleProceed = () => {
    if (cartItems.length === 0) {
      alert("No items in cart!");
      return;
    }

    const orderData = {
      orderId,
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
      customerId: customer ? customer._id : null,  // ✅ Attach customerId
      status: "Pending",
      notes: "",
      redeemedPoints
    };

    navigate("/payment", { state: { orderData, customer } });// Pass customer data too
  };

  return (
    <aside className="cart">
      <div className="cart-items-section">
      <h3>🛒 Cart Items</h3>
      <ul className="cart-list">
        {cartItems.map((item, idx) => (
          <li key={idx} className="cart-item">
            {item.name} - ${item.price}
            <button className="remove-btn" onClick={() => onRemoveFromCart(idx)}>❌</button>
          </li>
        ))}
      </ul>
      </div>

      {/* Customer Search */}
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

      {/* Redeem Points */}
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
        <p>Loyalty Discount: -${loyaltyDiscount.toFixed(2)}</p>
        <p><strong>Total: ${finalTotal > 0 ? finalTotal.toFixed(2) : "0.00"}</strong></p>
        <p>Applied Coupon: {coupon ? coupon : "N/A"}</p>
      </div>

      {/* Actions */}
      <div className="cart-actions">
        <button className="coupon-btn" onClick={() => {
          const code = prompt("Enter Coupon Code (SAVE10 for 10% off):");
          if (code && code.toUpperCase() === "SAVE10") setCoupon("SAVE10");
          else alert("Invalid coupon!");
        }}>Coupon</button>

        <button className="discount-btn" onClick={() => {
          const value = prompt("Enter discount amount:");
          const amount = parseFloat(value);
          if (!isNaN(amount) && amount > 0) setDiscount(amount);
          else alert("Invalid discount value!");
        }}>Discount</button>

        <button className="hold-btn" onClick={() => { setHoldCart(cartItems); alert("Order held!"); }}>
          Hold Order
        </button>
      </div>

      {holdCart.length > 0 && (
        <button className="hold-btn" onClick={() => alert("Restored held order!")}>
          Restore Held Order
        </button>
      )}

      <button className="invoice-btn" onClick={handleGenerateInvoice}>Generate Invoice</button>
      <button className="pay-btn" onClick={handleProceed}>
        Proceed to Pay (${finalTotal > 0 ? finalTotal.toFixed(2) : "0.00"})
      </button>
    </aside>
  );
};

export default Cart;
