import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Orders.css";

const Orders = () => {
  const [orders, setOrders] = useState([]);

  const fetchOrders = async () => {
    try {
      const response = await axios.get("http://localhost:5000/billing");
      const orderList = Array.isArray(response.data.bills) ? response.data.bills : [];
      setOrders(orderList);
    } catch (error) {
      console.error("Error fetching orders:", error);
      setOrders([]);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Delete an order
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this order?")) return;

    try {
      await axios.delete(`http://localhost:5000/billing/${id}`);
      fetchOrders();
    } catch (error) {
      console.error("Error deleting order:", error);
    }
  };

  // Update Order Type / Table Number
  const handleUpdateOrder = async (order) => {
    try {
      await axios.put(`http://localhost:5000/billing/${order._id}`, {
        orderType: order.orderType,
        tableNumber: order.orderType === "Dine-In" ? order.tableNumber : null
      });
      alert("Order updated successfully!");
      fetchOrders();
    } catch (error) {
      console.error("Error updating order:", error);
      alert("Failed to update order");
    }
  };

  const handleOrderTypeChange = (idx, value) => {
    const updatedOrders = [...orders];
    updatedOrders[idx].orderType = value;
    if (value === "Takeaway") updatedOrders[idx].tableNumber = null;
    setOrders(updatedOrders);
  };

  const handleTableChange = (idx, value) => {
    const updatedOrders = [...orders];
    updatedOrders[idx].tableNumber = value;
    setOrders(updatedOrders);
  };

  return (
    <div className="orders-container">
      <h2>All Orders</h2>
      {orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        <table className="orders-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Bill Number</th>
              <th>Date</th>
              <th>Cashier ID</th>
              <th>Order Type</th>
              <th>Table Number</th>
              <th>Items</th>
              <th>Subtotal</th>
              <th>Discount</th>
              <th>Coupon</th>
              <th>Total</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order, idx) => (
              <tr key={order._id}>
                <td>{idx + 1}</td>
                <td>{order.billNumber}</td>
                <td>{new Date(order.date).toLocaleString()}</td>
                <td>{order.cashierId}</td>

                {/* Editable Order Type */}
                <td>
                  <select
                    value={order.orderType}
                    onChange={(e) => handleOrderTypeChange(idx, e.target.value)}
                  >
                    <option value="Takeaway">Takeaway</option>
                    <option value="Dine-In">Dine-In</option>
                  </select>
                </td>

                {/* Editable Table Number if Dine-In */}
                <td>
                  {order.orderType === "Dine-In" ? (
                    <input
                      type="text"
                      value={order.tableNumber || ""}
                      placeholder="Enter Table"
                      onChange={(e) => handleTableChange(idx, e.target.value)}
                    />
                  ) : (
                    "N/A"
                  )}
                </td>

                <td>
                  {order.items.map((item) => (
                    <div key={item._id}>
                      {item.itemName} x {item.quantity} (${item.lineTotal})
                    </div>
                  ))}
                </td>
                <td>${order.subtotal.toFixed(2)}</td>
                <td>${order.discount.toFixed(2)}</td>
                <td>{order.coupon || "N/A"}</td>
                <td>${order.totalAmount.toFixed(2)}</td>
                <td>
                  <button
                    className="update-btn"
                    onClick={() => handleUpdateOrder(order)}
                  >
                    Update
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(order._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Orders;
