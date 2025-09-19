// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import axios from 'axios';
// import { toast } from 'react-hot-toast';
// import './inventory-Dashboard.css';

// const InventoryDashboard = () => {
//   const navigate = useNavigate();
//   const [products, setProducts] = useState([]);
//   const [categories, setCategories] = useState([]);
//   const [selectedCategory, setSelectedCategory] = useState('all');
//   const [searchTerm, setSearchTerm] = useState('');
//   const [lowStockItems, setLowStockItems] = useState([]);
//   const [showChatbot, setShowChatbot] = useState(false);
//   const [chatMessages, setChatMessages] = useState([]);
//   const [chatInput, setChatInput] = useState('');
//   const [loading, setLoading] = useState(true);
//   const [showReports, setShowReports] = useState(false);
//   const [alerts, setAlerts] = useState([]);

//   // Cafe categories
//   const cafeCategories = [
//     { id: 'coffee', name: 'Coffee', icon: '☕', color: '#8B4513' },
//     { id: 'tea', name: 'Tea', icon: '🍵', color: '#228B22' },
//     { id: 'pastries', name: 'Pastries', icon: '🥐', color: '#DAA520' },
//     { id: 'sandwiches', name: 'Sandwiches', icon: '🥪', color: '#CD853F' },
//     { id: 'desserts', name: 'Desserts', icon: '🍰', color: '#FF69B4' },
//     { id: 'beverages', name: 'Cold Beverages', icon: '🥤', color: '#4169E1' },
//     { id: 'snacks', name: 'Snacks', icon: '🍪', color: '#FF6347' },
//     { id: 'breakfast', name: 'Breakfast', icon: '🍳', color: '#FFA500' }
//   ];

//   useEffect(() => {
//     fetchProducts();
//     fetchCategories();
//     checkLowStock();
//   }, []);

//   const fetchProducts = async () => {
//     try {
//       setLoading(true);
//       const response = await axios.get('http://localhost:5000/api/products');
//       setProducts(response.data);
//       checkLowStock(response.data);
//     } catch (error) {
//       toast.error('Failed to fetch products');
//       console.error('Error fetching products:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchCategories = async () => {
//     try {
//       const response = await axios.get('http://localhost:5000/api/categories');
//       setCategories(response.data);
//     } catch (error) {
//       console.error('Error fetching categories:', error);
//     }
//   };

//   const checkLowStock = (productList = products) => {
//     const lowStock = productList.filter(product => 
//       product.quantity <= (product.lowStockThreshold || 10)
//     );
//     setLowStockItems(lowStock);
    
//     if (lowStock.length > 0) {
//       const alertMessages = lowStock.map(item => ({
//         id: Date.now() + Math.random(),
//         type: 'warning',
//         message: `Low stock alert: ${item.name} (${item.quantity} remaining)`,
//         timestamp: new Date()
//       }));
//       setAlerts(prev => [...prev, ...alertMessages]);
//     }
//   };

//   const filteredProducts = products.filter(product => {
//     const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
//     const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
//                          product.description?.toLowerCase().includes(searchTerm.toLowerCase());
//     return matchesCategory && matchesSearch;
//   });

//   const handleChatSubmit = async (e) => {
//     e.preventDefault();
//     if (!chatInput.trim()) return;

//     const userMessage = { type: 'user', content: chatInput, timestamp: new Date() };
//     setChatMessages(prev => [...prev, userMessage]);

//     // Simulate AI response based on inventory data
//     const response = generateAIResponse(chatInput);
//     const aiMessage = { type: 'ai', content: response, timestamp: new Date() };
    
//     setTimeout(() => {
//       setChatMessages(prev => [...prev, aiMessage]);
//     }, 1000);

//     setChatInput('');
//   };

//   const generateAIResponse = (input) => {
//     const lowerInput = input.toLowerCase();
    
//     if (lowerInput.includes('low stock') || lowerInput.includes('stock level')) {
//       return `Currently ${lowStockItems.length} items are running low on stock: ${lowStockItems.map(item => item.name).join(', ')}. Consider restocking these items soon.`;
//     }
    
//     if (lowerInput.includes('total products') || lowerInput.includes('inventory count')) {
//       return `You have ${products.length} total products in your inventory across ${cafeCategories.length} categories.`;
//     }
    
//     if (lowerInput.includes('category') || lowerInput.includes('coffee') || lowerInput.includes('tea')) {
//       const categoryProducts = products.filter(p => lowerInput.includes(p.category?.toLowerCase()));
//       return `Found ${categoryProducts.length} products in the requested category. Total value: $${categoryProducts.reduce((sum, p) => sum + (p.price * p.quantity), 0).toFixed(2)}`;
//     }
    
//     return "I can help you with inventory management, stock levels, product information, and generating reports. What would you like to know?";
//   };

//   const generatePDFReport = () => {
//     const reportData = {
//       timestamp: new Date().toISOString(),
//       totalProducts: products.length,
//       lowStockItems: lowStockItems.length,
//       categories: cafeCategories.map(cat => ({
//         name: cat.name,
//         count: products.filter(p => p.category === cat.id).length,
//         value: products.filter(p => p.category === cat.id).reduce((sum, p) => sum + (p.price * p.quantity), 0)
//       })),
//       products: products.map(p => ({
//         name: p.name,
//         category: p.category,
//         quantity: p.quantity,
//         price: p.price,
//         status: p.quantity <= (p.lowStockThreshold || 10) ? 'Low Stock' : 'In Stock'
//       }))
//     };

//     // Create downloadable JSON report (PDF generation would require additional library)
//     const dataStr = JSON.stringify(reportData, null, 2);
//     const dataBlob = new Blob([dataStr], { type: 'application/json' });
//     const url = URL.createObjectURL(dataBlob);
//     const link = document.createElement('a');
//     link.href = url;
//     link.download = `inventory-report-${new Date().toISOString().split('T')[0]}.json`;
//     link.click();
    
//     toast.success('Report downloaded successfully!');
//   };

//   const dismissAlert = (alertId) => {
//     setAlerts(prev => prev.filter(alert => alert.id !== alertId));
//   };

//   return (
//     <div className="inventory-dashboard">
//       {/* Header */}
//       <header className="dashboard-header">
//         <div className="header-content">
//           <h1 className="dashboard-title">
//             <span className="cafe-icon">☕</span>
//             Cafe Inventory Management
//           </h1>
//           <div className="header-actions">
//             <button 
//               className="btn-manage"
//               onClick={() => navigate('/inventory/manage')}
//             >
//               📦 Manage Products
//             </button>
//             <button 
//               className="btn-view"
//               onClick={() => navigate('/inventory/view')}
//             >
//               👁️ View Catalog
//             </button>
//             <button 
//               className="btn-chatbot"
//               onClick={() => setShowChatbot(!showChatbot)}
//             >
//               🤖 AI Assistant
//             </button>
//             <button 
//               className="btn-reports"
//               onClick={() => setShowReports(!showReports)}
//             >
//               📊 Reports
//             </button>
//             <button 
//               className="btn-pdf"
//               onClick={generatePDFReport}
//             >
//               📄 Export PDF
//             </button>
//           </div>
//         </div>
//       </header>

//       {/* Alerts Section */}
//       {alerts.length > 0 && (
//         <div className="alerts-section">
//           {alerts.slice(0, 3).map(alert => (
//             <div key={alert.id} className={`alert alert-${alert.type}`}>
//               <span className="alert-message">{alert.message}</span>
//               <button 
//                 className="alert-dismiss"
//                 onClick={() => dismissAlert(alert.id)}
//               >
//                 ×
//               </button>
//             </div>
//           ))}
//         </div>
//       )}

//       {/* Stats Cards */}
//       <div className="stats-grid">
//         <div className="stat-card total-products">
//           <div className="stat-icon">📦</div>
//           <div className="stat-content">
//             <h3>{products.length}</h3>
//             <p>Total Products</p>
//           </div>
//         </div>
//         <div className="stat-card low-stock">
//           <div className="stat-icon">⚠️</div>
//           <div className="stat-content">
//             <h3>{lowStockItems.length}</h3>
//             <p>Low Stock Items</p>
//           </div>
//         </div>
//         <div className="stat-card categories">
//           <div className="stat-icon">🏷️</div>
//           <div className="stat-content">
//             <h3>{cafeCategories.length}</h3>
//             <p>Categories</p>
//           </div>
//         </div>
//         <div className="stat-card total-value">
//           <div className="stat-icon">💰</div>
//           <div className="stat-content">
//             <h3>${products.reduce((sum, p) => sum + (p.price * p.quantity), 0).toFixed(2)}</h3>
//             <p>Total Value</p>
//           </div>
//         </div>
//       </div>

//       {/* Search and Filters */}
//       <div className="controls-section">
//         <div className="search-container">
//           <input
//             type="text"
//             placeholder="Search products by name or description..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="search-input"
//           />
//           <span className="search-icon">🔍</span>
//         </div>
//       </div>

//       {/* Category Filter */}
//       <div className="category-filter">
//         <button
//           className={`category-btn ${selectedCategory === 'all' ? 'active' : ''}`}
//           onClick={() => setSelectedCategory('all')}
//         >
//           All Categories
//         </button>
//         {cafeCategories.map(category => (
//           <button
//             key={category.id}
//             className={`category-btn ${selectedCategory === category.id ? 'active' : ''}`}
//             onClick={() => setSelectedCategory(category.id)}
//             style={{ '--category-color': category.color }}
//           >
//             <span className="category-icon">{category.icon}</span>
//             {category.name}
//           </button>
//         ))}
//       </div>

//       {/* Products Grid */}
//       <div className="products-section">
//         {loading ? (
//           <div className="loading-spinner">
//             <div className="spinner"></div>
//             <p>Loading products...</p>
//           </div>
//         ) : (
//           <div className="products-grid">
//             {filteredProducts.map(product => (
//               <div key={product._id} className="product-card">
//                 <div className="product-image">
//                   {product.image ? (
//                     <img src={product.image} alt={product.name} />
//                   ) : (
//                     <div className="placeholder-image">
//                       <span>📷</span>
//                     </div>
//                   )}
//                   <div className={`stock-indicator ${product.quantity <= (product.lowStockThreshold || 10) ? 'low' : 'good'}`}>
//                     {product.quantity <= (product.lowStockThreshold || 10) ? '⚠️' : '✅'}
//                   </div>
//                 </div>
//                 <div className="product-info">
//                   <h3 className="product-name">{product.name}</h3>
//                   <p className="product-description">{product.description}</p>
//                   <div className="product-details">
//                     <span className="product-price">${product.price}</span>
//                     <span className={`product-stock ${product.quantity <= (product.lowStockThreshold || 10) ? 'low' : ''}`}>
//                       Stock: {product.quantity}
//                     </span>
//                   </div>
//                   <div className="product-category">
//                     {cafeCategories.find(cat => cat.id === product.category)?.icon} 
//                     {cafeCategories.find(cat => cat.id === product.category)?.name}
//                   </div>
//                   <div className="product-actions">
//                     <button className="btn-edit">Edit</button>
//                     <button className="btn-restock">Restock</button>
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}
//       </div>

//       {/* AI Chatbot */}
//       {showChatbot && (
//         <div className="chatbot-overlay">
//           <div className="chatbot-container">
//             <div className="chatbot-header">
//               <h3>🤖 AI Inventory Assistant</h3>
//               <button onClick={() => setShowChatbot(false)}>×</button>
//             </div>
//             <div className="chatbot-messages">
//               {chatMessages.map((message, index) => (
//                 <div key={index} className={`message ${message.type}`}>
//                   <div className="message-content">{message.content}</div>
//                   <div className="message-time">
//                     {message.timestamp.toLocaleTimeString()}
//                   </div>
//                 </div>
//               ))}
//             </div>
//             <form onSubmit={handleChatSubmit} className="chatbot-input">
//               <input
//                 type="text"
//                 value={chatInput}
//                 onChange={(e) => setChatInput(e.target.value)}
//                 placeholder="Ask about inventory, stock levels, reports..."
//               />
//               <button type="submit">Send</button>
//             </form>
//           </div>
//         </div>
//       )}

//       {/* Reports Modal */}
//       {showReports && (
//         <div className="reports-overlay">
//           <div className="reports-container">
//             <div className="reports-header">
//               <h3>📊 Inventory Reports</h3>
//               <button onClick={() => setShowReports(false)}>×</button>
//             </div>
//             <div className="reports-content">
//               <div className="report-summary">
//                 <h4>Current Inventory Summary</h4>
//                 <div className="summary-grid">
//                   {cafeCategories.map(category => {
//                     const categoryProducts = products.filter(p => p.category === category.id);
//                     const categoryValue = categoryProducts.reduce((sum, p) => sum + (p.price * p.quantity), 0);
//                     return (
//                       <div key={category.id} className="summary-item">
//                         <span className="summary-icon">{category.icon}</span>
//                         <div className="summary-details">
//                           <h5>{category.name}</h5>
//                           <p>{categoryProducts.length} items</p>
//                           <p>${categoryValue.toFixed(2)} value</p>
//                         </div>
//                       </div>
//                     );
//                   })}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default InventoryDashboard;



import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import './inventory-Dashboard.css';

const InventoryDashboard = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [lowStockItems, setLowStockItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // For Add Item
  const [newItem, setNewItem] = useState({ name: '', category: '', quantity: '', price: '' });

  // For Edit Item
  const [editItem, setEditItem] = useState(null);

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
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/api/inventory');
      setProducts(response.data);
      checkLowStock(response.data);
    } catch (error) {
      toast.error('Failed to fetch products');
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const checkLowStock = (productList = products) => {
    const lowStock = productList.filter(product =>
      product.quantity <= (product.lowStockThreshold || 10)
    );
    setLowStockItems(lowStock);
  };

  // ------------------ CRUD ------------------ //

  // Add new item
  const addItem = async () => {
    try {
      const response = await axios.post("http://localhost:5000/api/inventory", newItem);
      setProducts([...products, response.data]);
      setNewItem({ name: '', category: '', quantity: '', price: '' });
      toast.success("Item added successfully!");
    } catch (error) {
      toast.error("Failed to add item");
      console.error("Error adding item:", error);
    }
  };

  // Update item
  const updateItem = async () => {
    try {
      const response = await axios.put(`http://localhost:5000/api/inventory/${editItem._id}`, editItem);
      setProducts(products.map((p) => (p._id === editItem._id ? response.data : p)));
      setEditItem(null);
      toast.success("Item updated successfully!");
    } catch (error) {
      toast.error("Failed to update item");
      console.error("Error updating item:", error);
    }
  };

  // Delete item
  const deleteItem = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/inventory/${id}`);
      setProducts(products.filter((p) => p._id !== id));
      toast.success("Item deleted successfully!");
    } catch (error) {
      toast.error("Failed to delete item");
      console.error("Error deleting item:", error);
    }
  };

  // ------------------ Filters ------------------ //
  const filteredProducts = products.filter(product => {
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="inventory-dashboard">

      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <h1 className="dashboard-title">
            <span className="cafe-icon">☕</span>
            Cafe Inventory Management
          </h1>
          <div className="header-actions">
            <button className="btn-manage" onClick={() => navigate('/inventory/manage')}>📦 Manage Products</button>
          </div>
        </div>
      </header>

      {/* Add Item Form */}
      <div className="add-item-form">
        <h3>Add New Item</h3>
        <input type="text" placeholder="Name" value={newItem.name}
          onChange={(e) => setNewItem({ ...newItem, name: e.target.value })} />
        <input type="text" placeholder="Category" value={newItem.category}
          onChange={(e) => setNewItem({ ...newItem, category: e.target.value })} />
        <input type="number" placeholder="Quantity" value={newItem.quantity}
          onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })} />
        <input type="number" placeholder="Price" value={newItem.price}
          onChange={(e) => setNewItem({ ...newItem, price: e.target.value })} />
        <button onClick={addItem}>➕ Add Item</button>
      </div>

      {/* Edit Item Form */}
      {editItem && (
        <div className="edit-item-form">
          <h3>Edit Item</h3>
          <input type="text" value={editItem.name}
            onChange={(e) => setEditItem({ ...editItem, name: e.target.value })} />
          <input type="text" value={editItem.category}
            onChange={(e) => setEditItem({ ...editItem, category: e.target.value })} />
          <input type="number" value={editItem.quantity}
            onChange={(e) => setEditItem({ ...editItem, quantity: e.target.value })} />
          <input type="number" value={editItem.price}
            onChange={(e) => setEditItem({ ...editItem, price: e.target.value })} />
          <button onClick={updateItem}>✅ Save</button>
          <button onClick={() => setEditItem(null)}>❌ Cancel</button>
        </div>
      )}

      {/* Search */}
      <div className="controls-section">
        <input type="text" placeholder="Search products..."
          value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
      </div>

      {/* Category Filter */}
      <div className="category-filter">
        <button
          className={`category-btn ${selectedCategory === 'all' ? 'active' : ''}`}
          onClick={() => setSelectedCategory('all')}
        >
          All Categories
        </button>
        {cafeCategories.map(category => (
          <button
            key={category.id}
            className={`category-btn ${selectedCategory === category.id ? 'active' : ''}`}
            onClick={() => setSelectedCategory(category.id)}
          >
            {category.icon} {category.name}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      <div className="products-section">
        {loading ? (
          <p>Loading products...</p>
        ) : (
          <div className="products-grid">
            {filteredProducts.map(product => (
              <div key={product._id} className="product-card">
                <h3>{product.name}</h3>
                <p>Category: {product.category}</p>
                <p>Qty: {product.quantity}</p>
                <p>Price: ${product.price}</p>
                <div className="product-actions">
                  <button onClick={() => setEditItem(product)}>✏️ Edit</button>
                  <button onClick={() => deleteItem(product._id)}>🗑️ Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default InventoryDashboard;

