import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import './inventory-Read.css';

const InventoryRead = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [showFilters, setShowFilters] = useState(false);

  // Cafe categories
  const cafeCategories = [
    { id: 'coffee', name: 'Coffee', icon: '☕', color: '#8B4513' },
    { id: 'tea', name: 'Tea', icon: '🍵', color: '#228B22' },
    { id: 'pastries', name: 'Pastries', icon: '🥐', color: '#DAA520' },
    { id: 'sandwiches', name: 'Sandwiches', icon: '🥪', color: '#CD853F' },
    { id: 'desserts', name: 'Desserts', icon: '🍰', color: '#FF69B4' },
    { id: 'beverages', name: 'Cold Beverages', icon: '🥤', color: '#4169E1' },
    { id: 'snacks', name: 'Snacks', icon: '🍪', color: '#FF6347' },
    { id: 'breakfast', name: 'Breakfast', icon: '🍳', color: '#FFA500' }
  ];

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/products');
      setProducts(response.data);
    } catch (error) {
      toast.error('Failed to fetch products');
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getStockStatus = (product) => {
    const threshold = product.lowStockThreshold || 10;
    if (product.quantity === 0) return 'out-of-stock';
    if (product.quantity <= threshold) return 'low-stock';
    return 'in-stock';
  };

  const getStockStatusText = (product) => {
    const status = getStockStatus(product);
    switch (status) {
      case 'out-of-stock': return 'Out of Stock';
      case 'low-stock': return 'Low Stock';
      default: return 'In Stock';
    }
  };

  const getCategoryInfo = (categoryId) => {
    return cafeCategories.find(cat => cat.id === categoryId) || 
           { name: 'Unknown', icon: '❓', color: '#999' };
  };

  const openProductModal = (product) => {
    setSelectedProduct(product);
  };

  const closeProductModal = () => {
    setSelectedProduct(null);
  };

  const exportData = (format) => {
    const exportData = filteredProducts.map(product => ({
      name: product.name,
      description: product.description,
      category: getCategoryInfo(product.category).name,
      price: product.price,
      quantity: product.quantity,
      status: getStockStatusText(product),
      lowStockThreshold: product.lowStockThreshold,
      createdAt: product.createdAt
    }));

    if (format === 'json') {
      const dataStr = JSON.stringify(exportData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `inventory-data-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
    } else if (format === 'csv') {
      const headers = Object.keys(exportData[0]).join(',');
      const csvData = exportData.map(row => Object.values(row).join(',')).join('\n');
      const csvContent = headers + '\n' + csvData;
      const dataBlob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `inventory-data-${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
    }
    
    toast.success(`Data exported as ${format.toUpperCase()}!`);
  };

  return (
    <div className="inventory-read">
      {/* Header */}
      <div className="read-header">
        <div className="header-content">
          <h1 className="page-title">
            <span className="title-icon">👁️</span>
            Product Catalog
          </h1>
          <div className="header-actions">
            <button 
              className="btn-filters"
              onClick={() => setShowFilters(!showFilters)}
            >
              <span className="btn-icon">🔧</span>
              Filters
            </button>
            <div className="view-toggle">
              <button
                className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
              >
                <span>⊞</span>
              </button>
              <button
                className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
              >
                <span>☰</span>
              </button>
            </div>
            <div className="export-dropdown">
              <button className="btn-export">
                <span className="btn-icon">📤</span>
                Export
              </button>
              <div className="export-menu">
                <button onClick={() => exportData('json')}>Export JSON</button>
                <button onClick={() => exportData('csv')}>Export CSV</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="stats-bar">
        <div className="stats-container">
          <div className="stat-item">
            <span className="stat-icon">📦</span>
            <div className="stat-info">
              <span className="stat-number">{products.length}</span>
              <span className="stat-label">Total Products</span>
            </div>
          </div>
          <div className="stat-item">
            <span className="stat-icon">✅</span>
            <div className="stat-info">
              <span className="stat-number">
                {products.filter(p => getStockStatus(p) === 'in-stock').length}
              </span>
              <span className="stat-label">In Stock</span>
            </div>
          </div>
          <div className="stat-item">
            <span className="stat-icon">⚠️</span>
            <div className="stat-info">
              <span className="stat-number">
                {products.filter(p => getStockStatus(p) === 'low-stock').length}
              </span>
              <span className="stat-label">Low Stock</span>
            </div>
          </div>
          <div className="stat-item">
            <span className="stat-icon">❌</span>
            <div className="stat-info">
              <span className="stat-number">
                {products.filter(p => getStockStatus(p) === 'out-of-stock').length}
              </span>
              <span className="stat-label">Out of Stock</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters Section */}
      {showFilters && (
        <div className="filters-section">
          <div className="filters-container">
            <div className="search-container">
              <input
                type="text"
                placeholder="Search products by name or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
              <span className="search-icon">🔍</span>
            </div>
            
            <div className="category-filters">
              <button
                className={`category-filter-btn ${selectedCategory === 'all' ? 'active' : ''}`}
                onClick={() => setSelectedCategory('all')}
              >
                All Categories
              </button>
              {cafeCategories.map(category => (
                <button
                  key={category.id}
                  className={`category-filter-btn ${selectedCategory === category.id ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(category.id)}
                  style={{ '--category-color': category.color }}
                >
                  <span className="category-icon">{category.icon}</span>
                  {category.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Products Section */}
      <div className="products-section">
        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading products...</p>
          </div>
        ) : (
          <>
            <div className="products-header">
              <h2 className="products-title">
                Products ({filteredProducts.length})
              </h2>
            </div>

            {viewMode === 'grid' ? (
              <div className="products-grid">
                {filteredProducts.map(product => {
                  const categoryInfo = getCategoryInfo(product.category);
                  const stockStatus = getStockStatus(product);
                  
                  return (
                    <div 
                      key={product._id} 
                      className={`product-card ${stockStatus}`}
                      onClick={() => openProductModal(product)}
                    >
                      <div className="product-image-container">
                        {product.image ? (
                          <img 
                            src={product.image} 
                            alt={product.name}
                            className="product-image"
                          />
                        ) : (
                          <div className="placeholder-image">
                            <span className="placeholder-icon">📷</span>
                          </div>
                        )}
                        <div className={`stock-badge ${stockStatus}`}>
                          {stockStatus === 'in-stock' && '✅'}
                          {stockStatus === 'low-stock' && '⚠️'}
                          {stockStatus === 'out-of-stock' && '❌'}
                        </div>
                      </div>
                      
                      <div className="product-content">
                        <h3 className="product-name">{product.name}</h3>
                        <p className="product-description">{product.description}</p>
                        
                        <div className="product-meta">
                          <div className="product-category">
                            <span className="category-icon">{categoryInfo.icon}</span>
                            <span className="category-name">{categoryInfo.name}</span>
                          </div>
                          <div className="product-price">${parseFloat(product.price).toFixed(2)}</div>
                        </div>
                        
                        <div className="product-footer">
                          <div className="quantity-info">
                            <span className="quantity-label">Stock:</span>
                            <span className={`quantity-value ${stockStatus}`}>
                              {product.quantity}
                            </span>
                          </div>
                          <div className={`status-indicator ${stockStatus}`}>
                            {getStockStatusText(product)}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="products-list">
                {filteredProducts.map(product => {
                  const categoryInfo = getCategoryInfo(product.category);
                  const stockStatus = getStockStatus(product);
                  
                  return (
                    <div 
                      key={product._id} 
                      className={`product-list-item ${stockStatus}`}
                      onClick={() => openProductModal(product)}
                    >
                      <div className="list-item-image">
                        {product.image ? (
                          <img 
                            src={product.image} 
                            alt={product.name}
                            className="list-image"
                          />
                        ) : (
                          <div className="list-placeholder">📷</div>
                        )}
                      </div>
                      
                      <div className="list-item-content">
                        <div className="list-item-header">
                          <h3 className="list-item-name">{product.name}</h3>
                          <div className="list-item-price">${parseFloat(product.price).toFixed(2)}</div>
                        </div>
                        
                        <p className="list-item-description">{product.description}</p>
                        
                        <div className="list-item-footer">
                          <div className="list-item-category">
                            <span className="category-icon">{categoryInfo.icon}</span>
                            <span className="category-name">{categoryInfo.name}</span>
                          </div>
                          <div className="list-item-stock">
                            <span className="stock-label">Stock:</span>
                            <span className={`stock-value ${stockStatus}`}>
                              {product.quantity}
                            </span>
                          </div>
                          <div className={`list-status ${stockStatus}`}>
                            {getStockStatusText(product)}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {filteredProducts.length === 0 && (
              <div className="no-products">
                <div className="no-products-icon">🔍</div>
                <h3>No products found</h3>
                <p>Try adjusting your search criteria or filters</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="product-modal-overlay" onClick={closeProductModal}>
          <div className="product-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Product Details</h2>
              <button className="modal-close" onClick={closeProductModal}>×</button>
            </div>
            
            <div className="modal-content">
              <div className="modal-image-section">
                {selectedProduct.image ? (
                  <img 
                    src={selectedProduct.image} 
                    alt={selectedProduct.name}
                    className="modal-image"
                  />
                ) : (
                  <div className="modal-placeholder">
                    <span className="placeholder-icon">📷</span>
                    <p>No image available</p>
                  </div>
                )}
              </div>
              
              <div className="modal-info-section">
                <h3 className="modal-product-name">{selectedProduct.name}</h3>
                <p className="modal-product-description">{selectedProduct.description}</p>
                
                <div className="modal-details-grid">
                  <div className="detail-item">
                    <span className="detail-label">Category:</span>
                    <span className="detail-value">
                      {getCategoryInfo(selectedProduct.category).icon} {getCategoryInfo(selectedProduct.category).name}
                    </span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="detail-label">Price:</span>
                    <span className="detail-value price">${parseFloat(selectedProduct.price).toFixed(2)}</span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="detail-label">Stock Quantity:</span>
                    <span className={`detail-value quantity ${getStockStatus(selectedProduct)}`}>
                      {selectedProduct.quantity}
                    </span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="detail-label">Status:</span>
                    <span className={`detail-value status ${getStockStatus(selectedProduct)}`}>
                      {getStockStatusText(selectedProduct)}
                    </span>
                  </div>
                  
                  <div className="detail-item">
                    <span className="detail-label">Low Stock Threshold:</span>
                    <span className="detail-value">{selectedProduct.lowStockThreshold || 10}</span>
                  </div>
                  
                  {selectedProduct.createdAt && (
                    <div className="detail-item">
                      <span className="detail-label">Created:</span>
                      <span className="detail-value">
                        {new Date(selectedProduct.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryRead;
