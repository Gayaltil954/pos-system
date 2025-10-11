import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import './inventory-update.css';

const InventoryUpdate = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [originalProduct, setOriginalProduct] = useState(null);
  const [notifying, setNotifying] = useState(false);
  const [lastNotifyMessage, setLastNotifyMessage] = useState(null); // { subject, text, threshold, sent, suppliers: [] }
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'chinese',
    price: '',
    quantity: '',
    lowStockThreshold: '10',
    image: null
  });

  // Cafe categories (standardized across inventory pages)
  const cafeCategories = [
    { id: 'chinese', name: 'Chinese', icon: '🥡' },
    { id: 'beverages', name: 'Beverages', icon: '🥤' },
    { id: 'bakery', name: 'Bakery', icon: '🥐' },
    { id: 'pizza', name: 'Pizza', icon: '🍕' },
    { id: 'burgers', name: 'Burgers', icon: '🍔' },
  ];

  useEffect(() => {
    if (id) {
      fetchProduct();
    }
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:5000/inventory/${id}`);
      const product = response.data;
      
      setOriginalProduct(product);
      setFormData({
        name: product.name || '',
        description: product.description || '',
        category: product.category || 'chinese',
        price: product.price || '',
        quantity: product.quantity || '',
        lowStockThreshold: product.lowStockThreshold || '10',
        image: null,
      });
    } catch (error) {
      toast.error('Failed to fetch product details');
      console.error('Error fetching product:', error);
      navigate('/inventory');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = async (e) => {
    const { name, value, files } = e.target;
    if (name === 'image' && files && files[0]) {
      try {
        const formDataUpload = new FormData();
        formDataUpload.append('file', files[0]);
        const resp = await axios.post('http://localhost:5000/upload', formDataUpload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        const url = resp?.data?.file?.url || resp?.data?.url;
        if (url) {
          setFormData(prev => ({ ...prev, image: url }));
          toast.success('Image uploaded');
        } else {
          toast.error('Upload succeeded but URL missing');
        }
      } catch (err) {
        console.error(err);
        toast.error('Image upload failed');
      }
      return;
    }
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    const errors = [];
    
    if (!formData.name.trim()) errors.push('Product name is required');
    // Description is optional; if provided, must be at least 10 characters
    if (formData.description && formData.description.trim().length > 0 && formData.description.trim().length < 10) {
      errors.push('Description must be at least 10 characters when provided');
    }
    if (!formData.price || formData.price <= 0) errors.push('Valid price is required');
    if (!formData.quantity || formData.quantity < 0) errors.push('Valid quantity is required');
    if (formData.name.length < 2) errors.push('Product name must be at least 2 characters');
    
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const errors = validateForm();
    if (errors.length > 0) {
      errors.forEach(error => toast.error(error));
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        name: formData.name,
        description: formData.description,
        category: formData.category,
        price: formData.price ? Number(formData.price) : 0,
        quantity: formData.quantity ? Number(formData.quantity) : 0,
        lowStockThreshold: formData.lowStockThreshold ? Number(formData.lowStockThreshold) : 10,
      };
      if (formData.image) {
        payload.image = formData.image; // URL returned from backend /upload
      }

      const res = await axios.put(`http://localhost:5000/inventory/${id}`, payload);
      try { console.debug('Update status:', res?.status); } catch {}

      // Navigate back to inventory list and request refresh
      navigate('/inventory', { state: { refresh: true } });
      toast.success('Product updated successfully!');
    } catch (error) {
      toast.error('Failed to update product');
      console.error('Error updating product:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/inventory');
  };

  const resetForm = () => {
    if (originalProduct) {
      setFormData({
        name: originalProduct.name || '',
        description: originalProduct.description || '',
        category: originalProduct.category || 'coffee',
        price: originalProduct.price || '',
        quantity: originalProduct.quantity || '',
        lowStockThreshold: originalProduct.lowStockThreshold || '10',
        image: null
      });
      toast('Form reset to original values');
    }
  };

  const getStockStatus = (quantity, threshold = 10) => {
    if (quantity === 0) return 'out-of-stock';
    if (quantity <= threshold) return 'low-stock';
    return 'in-stock';
  };

  const getStockStatusText = (quantity, threshold = 10) => {
    const status = getStockStatus(quantity, threshold);
    switch (status) {
      case 'out-of-stock': return 'Out of Stock';
      case 'low-stock': return 'Low Stock';
      default: return 'In Stock';
    }
  };

  const buildNotificationText = (product, threshold) => {
    const name = product?.name || formData.name;
    const qty = Number(product?.quantity ?? formData.quantity ?? 0);
    return {
      subject: `Low stock alert: ${name}`,
      text: `Hello,\n\nThis is an automated notification from the inventory system.\nProduct: ${name}\nCurrent stock: ${qty}\nThreshold: ${threshold}\n\nPlease arrange a refill at your earliest convenience.\n\nThank you.`,
      threshold,
    };
  };

  const notifySupplier = async () => {
    if (!originalProduct?._id) return;
    try {
      setNotifying(true);
      const threshold = Number(formData.lowStockThreshold || originalProduct.lowStockThreshold || 10);
      const url = `http://localhost:5000/inventory/${originalProduct._id}/notify-low?threshold=${threshold}`;
      const { data } = await axios.post(url);
      const msg = buildNotificationText({ name: originalProduct.name, quantity: originalProduct.quantity }, threshold);
      const sent = (data?.notifications || []).filter(n => n.status === 'fulfilled').length;
      setLastNotifyMessage({ ...msg, sent, suppliers: data?.suppliers || [], notifications: data?.notifications || [] });
      toast.success('Supplier notified successfully');
      alert(`Notifications sent: ${sent}`);
      try { console.debug('Notify result:', data); } catch {}
    } catch (error) {
      toast.error('Failed to notify supplier');
      console.error('Notify supplier error:', error);
    } finally {
      setNotifying(false);
    }
  };

  const deleteItem = async () => {
    if (!originalProduct?._id) return;
    const ok = window.confirm('Are you sure you want to delete this product? This action cannot be undone.');
    if (!ok) return;
    try {
      await axios.delete(`http://localhost:5000/inventory/${originalProduct._id}`);
      toast.success('Product deleted successfully');
      navigate('/inventory', { state: { refresh: true } });
    } catch (error) {
      toast.error('Failed to delete product');
      console.error('Delete product error:', error);
    }
  };

  if (loading) {
    return (
      <div className="inventory-update">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading product details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="inventory-update">
      {/* Header */}
      <div className="update-header">
        <div className="header-content">
          <div className="header-left">
            <button className="btn-back" onClick={handleCancel}>
              <span className="btn-icon">←</span>
              Back to Inventory
            </button>
            <h1 className="page-title">
              <span className="title-icon">✏️</span>
              Edit Product
            </h1>
          </div>
          <div className="header-actions">
            <button className="btn-reset" onClick={resetForm}>
              <span className="btn-icon">🔄</span>
              Reset
            </button>
            <button
              className="btn-notify"
              type="button"
              disabled={notifying || !(originalProduct && Number(originalProduct.quantity) <= Number(originalProduct.lowStockThreshold || 10))}
              onClick={notifySupplier}
              title={originalProduct && Number(originalProduct.quantity) > Number(originalProduct.lowStockThreshold || 10) ? 'Notify enabled only when stock is low' : 'Send low stock notification to suppliers'}
            >
              <span className="btn-icon">📣</span>
              {notifying ? 'Notifying...' : 'Notify Supplier'}
            </button>
            <button
              className="btn-danger"
              type="button"
              onClick={deleteItem}
            >
              <span className="btn-icon">🗑️</span>
              Delete
            </button>
          </div>
        </div>
      </div>

      {/* Product Info Card */}
      {originalProduct && (
        <div className="product-info-card">
          <div className="info-container">
            <div className="product-preview">
              {originalProduct.image ? (
                <img 
                  src={originalProduct.image} 
                  alt={originalProduct.name}
                  className="preview-image"
                />
              ) : (
                <div className="preview-placeholder">
                  <span className="placeholder-icon">📷</span>
                </div>
              )}
              <div className="preview-details">
                <h3 className="preview-name">{originalProduct.name}</h3>
                <p className="preview-id">ID: {originalProduct._id}</p>
                <div className="preview-meta">
                  <span className="preview-category">
                    {cafeCategories.find(cat => cat.id === originalProduct.category)?.icon}
                    {cafeCategories.find(cat => cat.id === originalProduct.category)?.name}
                  </span>
                  <span className={`preview-status ${getStockStatus(originalProduct.quantity, originalProduct.lowStockThreshold)}`}>
                    {getStockStatusText(originalProduct.quantity, originalProduct.lowStockThreshold)}
                  </span>
                </div>
              </div>
            </div>
            <div className="info-notice">
              <div className="notice-icon">ℹ️</div>
              <div className="notice-content">
                <h4>Edit Guidelines</h4>
                <ul>
                  <li>Product ID cannot be changed</li>
                  <li>All other fields can be modified</li>
                  <li>Changes will be saved immediately upon submission</li>
                  <li>Image upload will replace the existing image</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Update Form */}
      <div className="update-form-section">
        <div className="form-container">
          <form onSubmit={handleSubmit} className="update-form">
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="name">Product Name *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter product name"
                  required
                  className="form-input"
                />
                <div className="field-hint">Minimum 2 characters required</div>
              </div>

              <div className="form-group">
                <label htmlFor="category">Category *</label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                  className="form-select"
                >
                  {cafeCategories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.icon} {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="price">Price ($) *</label>
                <input
                  type="number"
                  id="price"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  required
                  className="form-input"
                />
                <div className="field-hint">Must be greater than 0</div>
              </div>

              <div className="form-group">
                <label htmlFor="quantity">Quantity *</label>
                <input
                  type="number"
                  id="quantity"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  placeholder="0"
                  min="0"
                  required
                  className="form-input"
                />
                <div className="field-hint">Current stock level</div>
              </div>

              <div className="form-group">
                <label htmlFor="lowStockThreshold">Low Stock Threshold</label>
                <input
                  type="number"
                  id="lowStockThreshold"
                  name="lowStockThreshold"
                  value={formData.lowStockThreshold}
                  onChange={handleInputChange}
                  placeholder="10"
                  min="0"
                  className="form-input"
                />
                <div className="field-hint">Alert when stock falls below this number</div>
              </div>

              <div className="form-group">
                <label htmlFor="image">Update Product Image</label>
                <input
                  type="file"
                  id="image"
                  name="image"
                  onChange={handleInputChange}
                  accept="image/*"
                  className="file-input"
                />
                <div className="field-hint">Leave empty to keep current image</div>
                <div style={{ marginTop: 8 }}>
                  <label htmlFor="imageUrl" className="small-label">Or paste Image URL</label>
                  <input
                    id="imageUrl"
                    type="text"
                    className="form-input"
                    placeholder="http://localhost:5000/uploads/your-file.jpg"
                    value={formData.image || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, image: e.target.value }))}
                  />
                  <div className="field-hint">You can use an existing file from /uploads</div>
                </div>
              </div>
              <div className="form-group full-width">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Enter product description (minimum 10 characters)"
                  rows="4"
                  className="form-textarea"
                />
                {formData.description && formData.description.length < 10 && (
                  <div className="field-error">Minimum 10 characters required</div>
                )}
              </div>
            </div>
            {/* Preview Section */}
            <div className="preview-section">
              <h3 className="preview-title">
                <span className="preview-icon">👁️</span>
                <span className="preview-title-text">Live Preview</span>
              </h3>
              <div className="preview-card">
                <div className="preview-card-header">
                  <h4>{formData.name || 'Product Name'}</h4>
                  <span className="preview-price">${parseFloat(formData.price || 0).toFixed(2)}</span>
                </div>
                <p className="preview-description">{formData.description || 'Product description...'}</p>
                <div className="preview-card-footer">
                  <span className="preview-category-badge">
                    {cafeCategories.find(cat => cat.id === formData.category)?.icon}
                    {cafeCategories.find(cat => cat.id === formData.category)?.name}
                  </span>
                  <span className={`preview-stock-badge ${getStockStatus(parseInt(formData.quantity) || 0, parseInt(formData.lowStockThreshold) || 10)}`}>
                    Stock: {formData.quantity || 0}
                  </span>
                </div>
              </div>
            </div>

            <div className="form-actions">
              <button 
                type="submit" 
                className="btn-submit"
                disabled={submitting}
              >
                <span className="btn-icon">
                  {submitting ? '⏳' : '💾'}
                </span>
                {submitting ? 'Updating...' : 'Update Product'}
              </button>
              <button 
                type="button" 
                className="btn-cancel"
                onClick={handleCancel}
                disabled={submitting}
              >
                <span className="btn-icon">❌</span>
                Cancel
              </button>
            </div>
          </form>
          {lastNotifyMessage && (
            <div className="notify-preview">
              <h3 className="notify-title">Last Supplier Notification</h3>
              <div className="notify-block">
                <div><strong>Subject:</strong> {lastNotifyMessage.subject}</div>
                <div><strong>Threshold:</strong> {lastNotifyMessage.threshold}</div>
                <div style={{ whiteSpace: 'pre-wrap', marginTop: 8 }}>
                  {lastNotifyMessage.text}
                </div>
                <div style={{ marginTop: 8 }}>
                  <strong>Result:</strong> Sent {lastNotifyMessage.sent} notification(s)
                </div>
                {Array.isArray(lastNotifyMessage.notifications) && lastNotifyMessage.notifications.length > 0 && (
                  <ul className="notify-result-list">
                    {lastNotifyMessage.notifications.map((n, idx) => (
                      <li key={idx}>
                        {n.supplierName || n.supplierId}: {n.status}{n.error ? ` - ${String(n.error)}` : ''}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InventoryUpdate;