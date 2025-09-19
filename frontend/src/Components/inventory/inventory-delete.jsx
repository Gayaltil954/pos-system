import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import './inventory-delete.css';

const InventoryDelete = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [product, setProduct] = useState(null);
  const [confirmText, setConfirmText] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);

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
      setProduct(response.data);
    } catch (error) {
      toast.error('Failed to fetch product details');
      console.error('Error fetching product:', error);
      navigate('/inventory/manage');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (confirmText.toLowerCase() !== 'delete') {
      toast.error('Please type "DELETE" to confirm');
      return;
    }

    try {
      setDeleting(true);
      await axios.delete(`/api/products/${id}`);
      toast.success('Product deleted successfully!');
      navigate('/inventory/manage');
    } catch (error) {
      toast.error('Failed to delete product');
      console.error('Error deleting product:', error);
    } finally {
      setDeleting(false);
    }
  };

  const handleCancel = () => {
    navigate('/inventory/manage');
  };

  const getCategoryInfo = (categoryId) => {
    return cafeCategories.find(cat => cat.id === categoryId) || 
           { name: 'Unknown', icon: '❓', color: '#999' };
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
      <div className="inventory-delete">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading product details...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="inventory-delete">
        <div className="error-container">
          <div className="error-icon">❌</div>
          <h2>Product Not Found</h2>
          <p>The product you're trying to delete could not be found.</p>
          <button className="btn-back" onClick={handleCancel}>
            Back to Inventory
          </button>
        </div>
      </div>
    );
  }

  const categoryInfo = getCategoryInfo(product.category);
  const stockStatus = getStockStatus(product.quantity, product.lowStockThreshold);

  return (
    <div className="inventory-delete">
      {/* Header */}
      <div className="delete-header">
        <div className="header-content">
          <div className="header-left">
            <button className="btn-back" onClick={handleCancel}>
              <span className="btn-icon">←</span>
              Back to Inventory
            </button>
            <h1 className="page-title">
              <span className="title-icon">🗑️</span>
              Delete Product
            </h1>
          </div>
        </div>
      </div>

      {/* Warning Banner */}
      <div className="warning-banner">
        <div className="banner-content">
          <div className="warning-icon">⚠️</div>
          <div className="warning-text">
            <h3>Permanent Action Warning</h3>
            <p>This action cannot be undone. The product will be permanently removed from your inventory.</p>
          </div>
        </div>
      </div>

      {/* Product Details */}
      <div className="product-details-section">
        <div className="details-container">
          <h2 className="section-title">
            <span className="section-icon">📋</span>
            Product to be Deleted
          </h2>
          
          <div className="product-card">
            <div className="product-image-section">
              {product.image ? (
                <img 
                  src={product.image} 
                  alt={product.name}
                  className="product-image"
                />
              ) : (
                <div className="placeholder-image">
                  <span className="placeholder-icon">📷</span>
                  <p>No image</p>
                </div>
              )}
              <div className={`status-overlay ${stockStatus}`}>
                {stockStatus === 'in-stock' && '✅'}
                {stockStatus === 'low-stock' && '⚠️'}
                {stockStatus === 'out-of-stock' && '❌'}
              </div>
            </div>
            
            <div className="product-info">
              <div className="product-header">
                <h3 className="product-name">{product.name}</h3>
                <span className="product-price">${parseFloat(product.price).toFixed(2)}</span>
              </div>
              
              <p className="product-description">{product.description}</p>
              
              <div className="product-meta-grid">
                <div className="meta-item">
                  <span className="meta-label">ID:</span>
                  <span className="meta-value product-id">{product._id}</span>
                </div>
                
                <div className="meta-item">
                  <span className="meta-label">Category:</span>
                  <span className="meta-value category">
                    {categoryInfo.icon} {categoryInfo.name}
                  </span>
                </div>
                
                <div className="meta-item">
                  <span className="meta-label">Stock:</span>
                  <span className={`meta-value stock ${stockStatus}`}>
                    {product.quantity} units
                  </span>
                </div>
                
                <div className="meta-item">
                  <span className="meta-label">Status:</span>
                  <span className={`meta-value status ${stockStatus}`}>
                    {getStockStatusText(product.quantity, product.lowStockThreshold)}
                  </span>
                </div>
                
                <div className="meta-item">
                  <span className="meta-label">Low Stock Threshold:</span>
                  <span className="meta-value">{product.lowStockThreshold || 10}</span>
                </div>
                
                {product.createdAt && (
                  <div className="meta-item">
                    <span className="meta-label">Created:</span>
                    <span className="meta-value">
                      {new Date(product.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Impact Analysis */}
      <div className="impact-analysis-section">
        <div className="analysis-container">
          <h2 className="section-title">
            <span className="section-icon">📊</span>
            Deletion Impact Analysis
          </h2>
          
          <div className="impact-grid">
            <div className="impact-item inventory">
              <div className="impact-icon">📦</div>
              <div className="impact-content">
                <h4>Inventory Impact</h4>
                <p>This product will be completely removed from your inventory system.</p>
                <div className="impact-details">
                  <span>Current Stock: {product.quantity} units</span>
                  <span>Estimated Value: ${(parseFloat(product.price) * product.quantity).toFixed(2)}</span>
                </div>
              </div>
            </div>
            
            <div className="impact-item data">
              <div className="impact-icon">💾</div>
              <div className="impact-content">
                <h4>Data Loss</h4>
                <p>All historical data and records for this product will be permanently lost.</p>
                <div className="impact-details">
                  <span>Product history will be deleted</span>
                  <span>Cannot be recovered after deletion</span>
                </div>
              </div>
            </div>
            
            <div className="impact-item reports">
              <div className="impact-icon">📈</div>
              <div className="impact-content">
                <h4>Reporting Impact</h4>
                <p>Future reports may show discrepancies due to this product removal.</p>
                <div className="impact-details">
                  <span>Historical reports affected</span>
                  <span>Category totals will change</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Alternatives Section */}
      <div className="alternatives-section">
        <div className="alternatives-container">
          <h2 className="section-title">
            <span className="section-icon">💡</span>
            Consider These Alternatives
          </h2>
          
          <div className="alternatives-grid">
            <div className="alternative-option">
              <div className="option-icon">✏️</div>
              <div className="option-content">
                <h4>Edit Product</h4>
                <p>Update product information instead of deleting</p>
                <button 
                  className="btn-alternative"
                  onClick={() => navigate(`/inventory/update/${product._id}`)}
                >
                  Edit Product
                </button>
              </div>
            </div>
            
            <div className="alternative-option">
              <div className="option-icon">📉</div>
              <div className="option-content">
                <h4>Set Stock to Zero</h4>
                <p>Keep the product but mark it as out of stock</p>
                <button 
                  className="btn-alternative"
                  onClick={() => {
                    // This would trigger a stock update to 0
                    toast.info('Use the edit function to set stock to zero');
                    navigate(`/inventory/update/${product._id}`);
                  }}
                >
                  Zero Stock
                </button>
              </div>
            </div>
            
            <div className="alternative-option">
              <div className="option-icon">📋</div>
              <div className="option-content">
                <h4>Archive Product</h4>
                <p>Move to archived status for future reference</p>
                <button 
                  className="btn-alternative"
                  onClick={() => {
                    toast.info('Archive feature coming soon');
                  }}
                >
                  Archive
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Section */}
      <div className="confirmation-section">
        <div className="confirmation-container">
          <h2 className="section-title danger">
            <span className="section-icon">🚨</span>
            Final Confirmation Required
          </h2>
          
          <div className="confirmation-content">
            <div className="confirmation-warning">
              <div className="warning-icon">⚠️</div>
              <div className="warning-content">
                <h4>This action is irreversible!</h4>
                <p>Once deleted, this product and all its data will be permanently lost.</p>
              </div>
            </div>
            
            <div className="confirmation-form">
              <label htmlFor="confirmText" className="confirm-label">
                Type <strong>"DELETE"</strong> to confirm deletion:
              </label>
              <input
                type="text"
                id="confirmText"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="Type DELETE here"
                className="confirm-input"
                autoComplete="off"
              />
              
              <div className="action-buttons">
                <button
                  onClick={handleDelete}
                  disabled={confirmText.toLowerCase() !== 'delete' || deleting}
                  className="btn-delete-confirm"
                >
                  <span className="btn-icon">
                    {deleting ? '⏳' : '🗑️'}
                  </span>
                  {deleting ? 'Deleting...' : 'Delete Product'}
                </button>
                
                <button
                  onClick={handleCancel}
                  disabled={deleting}
                  className="btn-cancel"
                >
                  <span className="btn-icon">❌</span>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InventoryDelete;
