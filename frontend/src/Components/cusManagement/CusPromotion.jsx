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

  // New states
  const [selectedPromos, setSelectedPromos] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [selectedCustomerIds, setSelectedCustomerIds] = useState([]);
  const [filterOption, setFilterOption] = useState("all"); // all | best

  const API_URL = "http://localhost:5000/api/promotion";
  const IMAGE_BASE_URL = "http://localhost:5000/uploadPromo/";

  // Fetch promotions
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

  // Add / Edit Promotion
  const handleSubmit = async (e) => {
    e.preventDefault();

    const newPriceNum = parseFloat(formData.price);
    const oldPriceNum = parseFloat(formData.oldPrice);
    if (oldPriceNum && newPriceNum >= oldPriceNum) {
      alert("⚠️ The new price must be lower than the old price.");
      return;
    }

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

      setFormData({ title: "", desc: "", price: "", oldPrice: "", image: "" });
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

  // Select promo checkbox
  const handlePromoSelect = (id) => {
    setSelectedPromos((prev) =>
      prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]
    );
  };

  // Open customer modal
  const openCustomerModal = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/customers/allWithTransactions"
      );
      setCustomers(res.data);
      setShowCustomerModal(true);
    } catch (err) {
      console.error("Failed to load customers:", err);
    }
  };

  // Select individual customer
  const handleCustomerSelect = (id) => {
    setSelectedCustomerIds((prev) =>
      prev.includes(id) ? prev.filter((cid) => cid !== id) : [...prev, id]
    );
  };

  // Send promotions
  const sendPromotionsToCustomers = async () => {
    if (selectedCustomerIds.length === 0 && filterOption !== "all") {
      alert("Please select at least one customer or choose 'All Customers'.");
      return;
    }

    try {
      await axios.post("http://localhost:5000/customers/sendEmails", {
        promotionIds: selectedPromos,
        customerIds:
          selectedCustomerIds.length > 0
            ? selectedCustomerIds
            : filterOption === "all"
            ? "all"
            : [],
      });

      alert("✅ Promotions sent successfully!");
      setShowCustomerModal(false);
      setSelectedPromos([]);
      setSelectedCustomerIds([]);
    } catch (err) {
      console.error("Failed to send emails:", err);
      alert("❌ Failed to send promotions.");
    }
  };

  return (
    <div className="promotion-page">
      <CusNavi />

      <div className="promotion-header">
        <span className="promo-badge">🔥 Manage Promotions</span>
        <h1>Promotion Management</h1>
      </div>

      {/* Add/Edit Promotion Form */}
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

      {/* Promotion Cards */}
      <div className="promotion-cards">
        {promotions.map((promo) => (
          <div key={promo._id} className="promo-card">
            <div className="promo-card-header">
              <input
                type="checkbox"
                className="promo-checkbox"
                checked={selectedPromos.includes(promo._id)}
                onChange={() => handlePromoSelect(promo._id)}
              />
              <img
                src={
                  promo.image
                    ? `${IMAGE_BASE_URL}${promo.image}`
                    : "https://via.placeholder.com/200x150?text=No+Image"
                }
                alt={promo.title}
                className="promo-img"
              />
            </div>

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

      {/* Send Promotion Button */}
      {selectedPromos.length > 0 && (
        <div className="send-promo-section">
          <button className="send-btn" onClick={openCustomerModal}>
            📧 Send to Customers ({selectedPromos.length})
          </button>
        </div>
      )}

      {/* Customer Modal */}
      {showCustomerModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>📋 Select Customers</h3>

            <div className="filter-section">
              <label>Filter:</label>
              <select
                value={filterOption}
                onChange={(e) => setFilterOption(e.target.value)}
              >
                <option value="all">All Customers</option>
                <option value="best">Best Buyers</option>
              </select>
            </div>

            {/* ✅ Select All */}
            <div className="select-all-section">
              <input
                type="checkbox"
                id="selectAll"
                checked={
                  selectedCustomerIds.length ===
                    customers.filter((cus) =>
                      filterOption === "best" ? cus.totalSpent >= 5000 : true
                    ).length && customers.length > 0
                }
                onChange={(e) => {
                  if (e.target.checked) {
                    const filteredIds = customers
                      .filter((cus) =>
                        filterOption === "best" ? cus.totalSpent >= 5000 : true
                      )
                      .map((cus) => cus._id);
                    setSelectedCustomerIds(filteredIds);
                  } else {
                    setSelectedCustomerIds([]);
                  }
                }}
              />
              <label htmlFor="selectAll">Select All Customers</label>
            </div>

            <div className="customer-list">
              {customers
                .filter((cus) =>
                  filterOption === "best" ? cus.totalSpent >= 5000 : true
                )
                .map((cus) => (
                  <div key={cus._id} className="customer-item">
                    <input
                      type="checkbox"
                      checked={selectedCustomerIds.includes(cus._id)}
                      onChange={() => handleCustomerSelect(cus._id)}
                    />
                    <span>
                      {cus.Cname} ({cus.Cemail})
                    </span>
                  </div>
                ))}
            </div>

            <div className="modal-actions">
              <button
                onClick={sendPromotionsToCustomers}
                className="send-btn"
              >
                📤 Send Emails
              </button>
              <button
                onClick={() => setShowCustomerModal(false)}
                className="cancel-btn"
              >
                ❌ Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CusPromotion;
