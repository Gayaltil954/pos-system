import React, { useState } from "react";
import axios from "axios";
import "./InventoryCreate.css";

const InventoryCreate = () => {
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    quantity: "",
    price: "",
  });

  const [message, setMessage] = useState("");

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  // Submit form data to backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:5000/api/inventory", formData); 
      setMessage("✅ Inventory item added successfully!");
      setFormData({ name: "", category: "", quantity: "", price: "" });
    } catch (error) {
      console.error(error);
      setMessage("❌ Error adding inventory item.");
    }
  };

  return (
    <div className="inventory-create-container">
      <h2>Add New Inventory Item</h2>
      {message && <p className="message">{message}</p>}

      <form className="inventory-form" onSubmit={handleSubmit}>
        <label>Name</label>
        <input
          type="text"
          name="name"
          placeholder="Enter item name"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <label>Category</label>
        <input
          type="text"
          name="category"
          placeholder="Enter category"
          value={formData.category}
          onChange={handleChange}
          required
        />

        <label>Quantity</label>
        <input
          type="number"
          name="quantity"
          placeholder="Enter quantity"
          value={formData.quantity}
          onChange={handleChange}
          required
        />

        <label>Price (LKR)</label>
        <input
          type="number"
          name="price"
          placeholder="Enter price"
          value={formData.price}
          onChange={handleChange}
          required
        />

        <button type="submit" className="btn-submit">Add Item</button>
      </form>
    </div>
  );
};

export default InventoryCreate;
