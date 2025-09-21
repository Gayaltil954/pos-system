// HoldOrders.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import "./holdOrders.css";

const HoldOrders = ({ onAddToCart, setOrderType, setTableNumber, setDiscount, setCoupon, setHoldId }) => {
  const [orders, setOrders] = useState([]);

  const fetchHoldOrders = async () => {
    try {
      const res = await axios.get("http://localhost:5000/hold-orders");
      setOrders(res.data);
    } catch (err) {
      console.error("Error fetching hold orders:", err);
    }
  };

  useEffect(() => {
    fetchHoldOrders();
  }, []);

  // Add order to cart
  const handleAdd = (order) => {
    // 1️⃣ Add items
    onAddToCart(order.items)
    
    // 2️⃣ Restore other fields
    setOrderType(order.orderType || "Takeaway");
    setTableNumber(order.tableNumber || "");
    setDiscount(0); // or restore discount if you saved it
    setCoupon(null); // or restore coupon if you saved it
    setHoldId(order._id); // Save hold order ID for potential deletion after checkout

    alert("Order added to cart with all details!");
  };

  const handleRemove = async (orderId) => {
    try {
      await axios.delete(`http://localhost:5000/hold-orders/${orderId}`);
      alert("Held order removed!");
      fetchHoldOrders();
    } catch (err) {
      console.error("Error removing held order:", err);
      alert("Failed to remove order!");
    }
  };

  return (
    <div className="hold-orders-container">
      <h2>Hold Orders List</h2>
      <table className="hold-orders-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Cashier ID</th>
            <th>Order Type</th>
            <th>Table Number</th>
            <th>Items</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order._id}>
              <td>{new Date(order.date).toLocaleString()}</td>
              <td>{order.cashierId}</td>
              <td>{order.orderType}</td>
              <td>{order.tableNumber || "-"}</td>
              <td>
                <ul>
                  {order.items.map((item, index) => (
                    <li key={index}>
                      {item.name} x{item.qty} (${item.price})
                    </li>
                  ))}
                </ul>
              </td>
              <td>
                <button
                  className="add-btn"
                  onClick={() => handleAdd(order)}
                  style={{ marginRight: "5px" }}
                >
                  Add
                </button>
                <button
                  className="remove-btn"
                  onClick={() => handleRemove(order._id)}
                >
                  Remove
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default HoldOrders;
