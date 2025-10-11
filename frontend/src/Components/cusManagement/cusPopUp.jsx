import React, { useState, useEffect } from "react";
import axios from "axios";
import "./cusPopUp.css";

const API_URL = "http://localhost:5000/customers";
const ADD_CUSTOMER_URL = "http://localhost:5000/customers/addCustomer";

const CusPopUp = ({ customerToEdit, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    Cname: "",
    Cemail: "",
    Cphone: "",
    loyaltyPoints: 0,
  });
  const [error, setError] = useState("");

  // If editing, populate form with existing data
  useEffect(() => {
    if (customerToEdit) {
      setFormData({
        Cname: customerToEdit.Cname || "",
        Cemail: customerToEdit.Cemail || "",
        Cphone: customerToEdit.Cphone || "",
        loyaltyPoints: customerToEdit.loyaltyPoints || 0,
      });
    }
  }, [customerToEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
  const { Cname, Cemail, Cphone, loyaltyPoints } = formData;

  if (!Cname.trim()) return "Name is required";
  // ✅ Check if name is only numbers
  if (/^\d+$/.test(Cname.trim())) return "Name cannot contain only numbers";

  if (!Cemail.trim()) return "Email is required";
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(Cemail)) return "Invalid email format";

  if (!Cphone.trim()) return "Phone is required";
  // ✅ Phone must start with 0 and have 10 digits
  const phoneRegex = /^0\d{9}$/;
  if (!phoneRegex.test(Cphone)) return "Phone must start with 0 and be 10 digits long";

  if (isNaN(loyaltyPoints) || loyaltyPoints < 0)
    return "Loyalty points must be ≥ 0";

  return null;
};


  const handleSave = async () => {
  const validationError = validateForm();
  if (validationError) return setError(validationError);

  try {
    let res;
    if (customerToEdit) {
      // Edit existing customer
      res = await axios.put(`${API_URL}/${customerToEdit._id}`, formData);
    } else {
      // Add new customer
      res = await axios.post(ADD_CUSTOMER_URL, formData, {  // use API_URL, not ADD_CUSTOMER_URL
        headers: { "Content-Type": "application/json" },
      });
    }

    onSave(res.data); // notify parent to update list
    onClose();
  } catch (err) {
    console.error("Save failed:", err);

    setError(err.response?.data?.message || "Failed to save customer to server.");
  }
};


  return (
    <div className="popup-overlay">
      <div className="popup-content">
        <button className="close-btn" onClick={onClose}>X</button>
        <h2>{customerToEdit ? "Edit Customer" : "Add New Customer"}</h2>
        {error && <p className="error">{error}</p>}

        <div className="form-section">
          <input type="text" name="Cname" placeholder="Name" value={formData.Cname} onChange={handleChange} />
          <input type="email" name="Cemail" placeholder="Email" value={formData.Cemail} onChange={handleChange} />
          <input type="text" name="Cphone" placeholder="Phone (10 digits)" value={formData.Cphone.toString()} onChange={handleChange} />
          <input type="number" name="loyaltyPoints" placeholder="Loyalty Points" value={formData.loyaltyPoints} onChange={handleChange} />

          <div className="popup-buttons">
            <button onClick={handleSave}>{customerToEdit ? "Update" : "Add Customer"}</button>
            <button onClick={onClose} className="cancel-btn">Cancel</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CusPopUp;