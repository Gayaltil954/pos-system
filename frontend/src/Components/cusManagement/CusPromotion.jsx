import React, { useEffect, useState } from "react";
import axios from "axios";
import CusNavi from "../Navigation/CusNavi";
import "./CusPromotion.css";

const CusPromotion = () => {
  const [promotions, setPromotions] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    desc: "",
    price: "",
    oldPrice: "",
    image: "",
  });
  const [editingId, setEditingId] = useState(null);

  const API_URL = "http://localhost:5000/api/promotion";
  const IMAGE_BASE_URL = "http://localhost:5000/uploadPromo/";
  

  const fetchPromotions = async () => {
    try {
      const res = await axios.get(API_URL);
      setPromotions(res.data);
    } catch (err) {
      console.error("Failed to load promotions:", err);
    }
  };

  useEffect(() => {
    fetchPromotions();
  }, []);

 const handleSubmit = async (e) => {
  e.preventDefault();

  // ✅ Validation: Prices must be valid numbers
  const newPriceNum = parseFloat(formData.price);
  const oldPriceNum = parseFloat(formData.oldPrice);

  // ✅ Validation: New price must be lower than old price
  if (newPriceNum >= oldPriceNum) {
    alert("⚠️ The new price must be lower than the old price.");
    return;
  }

  // 🧾 Prepare form data for backend
  const formDataToSend = new FormData();
  formDataToSend.append("title", formData.title.trim());
  formDataToSend.append("desc", formData.desc.trim());
  formDataToSend.append("price", formData.price.trim());
  formDataToSend.append("oldPrice", formData.oldPrice.trim());

  if (formData.image instanceof File) {
    formDataToSend.append("image", formData.image);
  }

  try {
    if (editingId) {
      await axios.put(`${API_URL}/${editingId}`, formDataToSend, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setEditingId(null);
    } else {
      await axios.post(`${API_URL}/add`, formDataToSend, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    }

    // Reset form after success
    setFormData({
      title: "",
      desc: "",
      price: "",
      oldPrice: "",
      image: "",
    });

    fetchPromotions();
  } catch (err) {
    console.error("Upload failed:", err.response?.data || err.message);
    alert("❌ Upload failed. Check console for details.");
  }
};



  const handleEdit = (promo) => {
    setFormData({
      title: promo.title,
      desc: promo.desc,
      price: promo.price,
      oldPrice: promo.oldPrice,
      image: "",
    });
    setEditingId(promo._id);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this promotion?")) {
      await axios.delete(`${API_URL}/${id}`);
      fetchPromotions();
    }
  };

  return (
    <div className="promotion-page">
      <CusNavi />

      <div className="promotion-header">
        <span className="promo-badge">🔥 Manage Promotions</span>
        <h1>Promotion Management</h1>
      </div>

      {/* 🧾 Input Form inside a Card */}
      <div className="promo-form-card">
        <h2>{editingId ? "✏️ Edit Promotion" : "➕ Add New Promotion"}</h2>
        <form className="promo-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              type="text"
              placeholder="Enter title"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="desc">Description</label>
            <textarea
              id="desc"
              placeholder="Enter description"
              value={formData.desc}
              onChange={(e) =>
                setFormData({ ...formData, desc: e.target.value })
              }
              required
              rows={4}
              className="promo-textarea"
            />
          </div>

          <div className="form-row">
            <div className="form-group half">
              <label htmlFor="price">New Price</label>
              <input
                id="price"
                type="text"
                placeholder="Enter new price"
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: e.target.value })
                }
                required
              />
            </div>

            <div className="form-group half">
              <label htmlFor="oldPrice">Old Price</label>
              <input
                id="oldPrice"
                type="text"
                placeholder="Enter old price"
                value={formData.oldPrice}
                onChange={(e) =>
                  setFormData({ ...formData, oldPrice: e.target.value })
                }
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="image">Upload Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                setFormData({ ...formData, image: e.target.files[0] })
              }
              required={!editingId}
            />
          </div>

          <button type="submit" className="submit-btn">
            {editingId ? "Update Promotion" : "Add Promotion"}
          </button>
        </form>
      </div>

      {/* 🧃 Promotion List */}
      <div className="promotion-cards">
        {promotions.map((promo) => (
          <div key={promo._id} className="promo-card">
            <img
              src={
                promo.image
                  ? `${IMAGE_BASE_URL}${promo.image}`
                  : "https://via.placeholder.com/200x150?text=No+Image"
              }
              alt={promo.title}
              className="promo-img"
            />
            <div className="promo-info">
              <h3>{promo.title}</h3>
              <p>{promo.desc}</p>
              <div className="promo-prices">
                <span className="new-price">{promo.price}</span>
                <span className="old-price">{promo.oldPrice}</span>
              </div>

              <div className="promo-actions">
                <button onClick={() => handleEdit(promo)} className="edit-btn">
                  ✏️ Edit
                </button>
                <button
                  onClick={() => handleDelete(promo._id)}
                  className="delete-btn"
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CusPromotion;