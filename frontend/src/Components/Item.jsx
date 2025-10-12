import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Item.css";
import { Link } from "react-router-dom";

const categories = ["All", "Chinese", "Beverages", "Bakery", "Pizza", "Burgers"];

const Item = ({ onAddToCart }) => {
  const [products, setProducts] = useState([]);
  const [searchName, setSearchName] = useState("");
  const [searchedItem, setSearchedItem] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get("http://localhost:5000/inventory"); // update your API endpoint
        setProducts(res.data);
      } catch (err) {
        console.error("Error fetching products:", err);
      }
    };

    fetchProducts();
  }, []);

  // Filter products by selected category
  const filteredProducts = products.filter((product) => {
    if (selectedCategory === "All") return true;
    return product.category.toLowerCase() === selectedCategory.toLowerCase();
  });

  // Handle category selection
  const handleCategoryClick = (category) => {
    setSelectedCategory(category);
    setSearchedItem(null); // Clear search when changing category
  };

  // Search by product name
  const handleSearch = () => {
    const item = products.find(
      (p) => p.name.toLowerCase() === searchName.toLowerCase()
    );
    if (item) {
      setSearchedItem(item);
    } else {
      alert("Item not found!");
      setSearchedItem(null);
    }
  };

  return (
    <main className="main-content">
      <header className="header">
      <div className="category-header-row">
        <h2>Select Category</h2>
        <Link to="/hold-orders">
          <button className="hold-order-btn">Hold Order List</button>
        </Link>
      </div>
        <div className="categories">
          {categories.map((cat, index) => (
            <button 
              key={index} 
              className={`category-btn ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => handleCategoryClick(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search by Product Name */}
        <div className="search-section">
          <input
            type="text"
            placeholder="Enter Item Name"
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
          />
          <button onClick={handleSearch}>Search</button>
        </div>

        {/* Display searched item */}
        {searchedItem && (
          <div className="searched-item">
            {searchedItem.image && (
              <img
                src={searchedItem.image.startsWith('http') ? searchedItem.image : `http://localhost:5000/${searchedItem.image}`}
                alt={searchedItem.name}
                className="searched-item-image"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.style.display = 'none';
                }}
              />
            )}
            <h4>{searchedItem.name}</h4>
            <p>Category: {searchedItem.category}</p>
            <p>Price: ${searchedItem.price}</p>
            <p>Stock: {searchedItem.quantity}</p>
            <button onClick={() => onAddToCart(searchedItem)}>Add to Cart</button>
          </div>
        )}
      </header>

      <div className="products">
        {filteredProducts.length > 0 ? (
          filteredProducts.map((product) => (
            <div
              key={product._id}
              className="product-card"
              onClick={() => onAddToCart(product)}
            >
            {/* Display uploaded image from inventory or fallback to placeholder */}
            {product.image ? (
              <img
                src={product.image.startsWith('http') ? product.image : `http://localhost:5000/${product.image}`}
                alt={product.name}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect fill="%23f3f4f6" width="200" height="200"/%3E%3Ctext fill="%23667eea" x="50%25" y="50%25" text-anchor="middle" dy=".3em" font-size="48"%3E🍽️%3C/text%3E%3C/svg%3E';
                }}
              />
            ) : (
              <div className="placeholder-image">
                <span>🍽️</span>
              </div>
            )}
            <h3>{product.name}</h3>
            <p className="price">${product.price.toFixed(2)}</p>
            <p className="stock">In Stock ({product.quantity})</p>
            <p className="category">{product.category}</p>
          </div>
          ))
        ) : (
          <div className="no-products">
            <p>No products found in this category</p>
          </div>
        )}
      </div>
    </main>
  );
};

export default Item;
