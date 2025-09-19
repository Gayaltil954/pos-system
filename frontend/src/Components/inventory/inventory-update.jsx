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
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'coffee',
    price: '',
    quantity: '',
    lowStockThreshold: '10',
    image: null
  });

  // Cafe categories
  const cafeCategories = [
    { id: 'coffee', name: 'Coffee', icon: '☕' },
    { id: 'tea', name: 'Tea', icon: '🍵' },
    { id: 'pastries', name: 'Pastries', icon: '🥐' },
    { id: 'sandwiches', name: 'Sandwiches', icon: '🥪' },
    { id: 'desserts', name: 'Desserts', icon: '🍰' },
    { id: 'beverages', name: 'Cold Beverages', icon: '🥤' },
    { id: 'snacks', name: 'Snacks', icon: '🍪' },
    { id: 'breakfast', name: 'Breakfast', icon: '🍳' }
  ];

  useEffect(() => {
    if (id) {
      fetchProduct();
    }
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/products/${id}`);
      const product = response.data;
      
      setOriginalProduct(product);
      setFormData({
        name: product.name || '',
        description: product.description || '',
        category: product.category || 'coffee',
        price: product.price || '',
        quantity: product.quantity || '',
        lowStockThreshold: product.lowStockThreshold || '10',
        image: null // We don't set the existing image here as it's a file input
      });
    } catch (error) {
      toast.error('Failed to fetch product details');
      console.error('Error fetching product:', error);
      navigate('/inventory/manage');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === 'file') {
      setFormData(prev => ({ ...prev, [name]: files[0] }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const validateForm = () => {
    const errors = [];
    
    if (!formData.name.trim()) errors.push('Product name is required');
    if (!formData.description.trim()) errors.push('Description is required');
    if (!formData.price || formData.price <= 0) errors.push('Valid price is required');
    if (!formData.quantity || formData.quantity < 0) errors.push('Valid quantity is required');
    if (formData.name.length < 2) errors.push('Product name must be at least 2 characters');
    if (formData.description.length < 10) errors.push('Description must be at least 10 characters');
    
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
      const submitData = new FormData();
      
      // Only append changed fields
      Object.keys(formData).forEach(key => {
        if (key === 'image' && formData[key]) {
          submitData.append(key, formData[key]);
        } else if (key !== 'image' && formData[key] !== null && formData[key] !== '') {
          submitData.append(key, formData[key]);
        }
      });

      await axios.put(`/api/products/${id}`, submitData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      toast.success('Product updated successfully!');
      navigate('/inventory/manage');
    } catch (error) {
      toast.error('Failed to update product');
      console.error('Error updating product:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/inventory/manage');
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
      toast.info('Form reset to original values');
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
              </div>
            </div>

            <div className="form-group full-width">
              <label htmlFor="description">Description *</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Enter product description (minimum 10 characters)"
                rows="4"
                required
                className="form-textarea"
              />
              <div className="field-hint">Minimum 10 characters required</div>
            </div>

            {/* Preview Section */}
            <div className="preview-section">
              <h3 className="preview-title">
                <span className="preview-icon">👁️</span>
                Live Preview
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
        </div>
      </div>
    </div>
  );
};

export default InventoryUpdate;
