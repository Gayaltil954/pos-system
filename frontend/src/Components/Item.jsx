import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Item.css";
import { Link } from "react-router-dom";

const categories = ["All", "Chinese", "Beverages", "Bakery", "Pizza", "Burgers"];

const Item = ({ onAddToCart }) => {
  const [products, setProducts] = useState([]);
  const [searchName, setSearchName] = useState("");
  const [searchedItem, setSearchedItem] = useState(null);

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
            <button key={index} className="category-btn">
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
            <h4>{searchedItem.name}</h4>
            <p>Category: {searchedItem.category}</p>
            <p>Price: ${searchedItem.price}</p>
            <p>Stock: {searchedItem.quantity}</p>
            <button onClick={() => onAddToCart(searchedItem)}>Add to Cart</button>
          </div>
        )}
      </header>

      <div className="products">
        {products.map((product) => (
          <div
            key={product._id}
            className="product-card"
            onClick={() => onAddToCart(product)}
          >
            {/* No image in DB, fallback to default */}
            <img
              src={`/images/default.jpg`}
              alt={product.name}
            />
            <h3>{product.name}</h3>
            <p className="price">${product.price.toFixed(2)}</p>
            <p className="stock">In Stock ({product.quantity})</p>
            <p className="category">{product.category}</p>
          </div>
        ))}
      </div>
    </main>
  );
};

export default Item;
