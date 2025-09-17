import React, { useState } from 'react';
import './Home.css';
import { useNavigate } from "react-router-dom";


const categories = ['All', 'Chinese', 'Beverages', 'Bakery', 'Pizza', 'Burgers'];

const products = [
  { name: "Cheese Burger", price: 120, stock: 487, image: "cheese-burger.jpg" },
  { name: "Chicken Burger", price: 220, stock: 483, image: "chicken-burger.jpg" },
  { name: "Chicken Pizza", price: 250, stock: 476, image: "chicken-pizza.jpg" },
  { name: "Chilli Potato", price: 50, stock: 473, image: "chilli-potato.jpg" },
  { name: "Chocolate Cream Pastry", price: 100, stock: 488, image: "chocolate-pastry.jpg" },
  { name: "Cold Coffee", price: 40, stock: 476, image: "cold-coffee.jpg" },
  { name: "Fruits (Weight Based)", price: 100, stock: 500, image: "fruits.jpg" },
  { name: "Lemonade", price: 50, stock: 497, image: "lemonade.jpg" },
  { name: "Mango Shake", price: 60, stock: 493, image: "mango-shake.jpg" },
  { name: "Margherita Pizza", price: 80, stock: 481, image: "margherita.jpg" },
];

const Home = () => {
  const [cartItems, setCartItems] = useState([]);
  const [coupon, setCoupon] = useState(null);
  const [discount, setDiscount] = useState(0);
  const [holdCart, setHoldCart] = useState([]);

  const navigate = useNavigate();


  const handleAddToCart = (product) => {
    setCartItems([...cartItems, product]);
  };

  const subtotal = cartItems.reduce((acc, item) => acc + item.price, 0);

  // Apply coupon
  const handleCoupon = () => {
    const code = prompt("Enter Coupon Code (e.g. SAVE10 for 10% off):");
    if (code && code.toUpperCase() === "SAVE10") {
      setCoupon("SAVE10");
    } else {
      alert("Invalid coupon code!");
      setCoupon(null);
    }
  };

  // Apply discount
  const handleDiscount = () => {
    const value = prompt("Enter discount amount:");
    const amount = parseFloat(value);
    if (!isNaN(amount) && amount > 0) {
      setDiscount(amount);
    } else {
      alert("Invalid discount value!");
    }
  };

  // Hold order
  const handleHoldOrder = () => {
    setHoldCart(cartItems);   // Save current cart
    setCartItems([]);         // Clear cart
    alert("Order held! You can restore it.");
  };

  // Restore held order
  const handleRestoreOrder = () => {
    setCartItems(holdCart);
    setHoldCart([]);
  };

  // Apply coupon discount (10% off)
  const couponDiscount = coupon === "SAVE10" ? subtotal * 0.1 : 0;
  const finalTotal = subtotal - couponDiscount - discount;

  return (
    <div className="home-container">
      <aside className="sidebar">
        <div className="sidebar-icon">🏠 Home</div>
        <div className="sidebar-icon">👤 Customers</div>
        <div className="sidebar-icon">🍽️ Tables</div>
        <div className="sidebar-icon">📦 Orders</div>
        <div className="sidebar-icon" onClick={() => navigate("/supplierDashboard")}>📊 Statistics</div>
        <div className="sidebar-icon">⚙️ Settings</div>
        <div className="sidebar-icon">🔓 Logout</div>
      </aside>

      <main className="main-content">
        <header className="header">
          <h2>Select Category</h2>
          <div className="categories">
            {categories.map((cat, index) => (
              <button key={index} className="category-btn">{cat}</button>
            ))}
          </div>
        </header>

        <div className="products">
          {products.map((product, index) => (
            <div key={index} className="product-card" onClick={() => handleAddToCart(product)}>
              <img src={`/images/${product.image}`} alt={product.name} />
              <h3>{product.name}</h3>
              <p className="price">${product.price.toFixed(2)}</p>
              <p className="stock">In Stock({product.stock})</p>
            </div>
          ))}
        </div>
      </main>

      <aside className="cart">
        <h3>🛒 Cart Items</h3>
        <ul className="cart-list">
          {cartItems.map((item, idx) => (
            <li key={idx}>{item.name} - ${item.price}</li>
          ))}
        </ul>
        <div className="cart-summary">
          <p>Subtotal: ${subtotal.toFixed(2)}</p>
          <p>Coupon Discount: -${couponDiscount.toFixed(2)}</p>
          <p>Manual Discount: -${discount.toFixed(2)}</p>
          <p><strong>Total: ${finalTotal > 0 ? finalTotal.toFixed(2) : "0.00"}</strong></p>
          <p>Applied Coupon: {coupon ? coupon : "N/A"}</p>
        </div>
        <div className="cart-actions">
          <button className="coupon-btn" onClick={handleCoupon}>Coupon</button>
          <button className="discount-btn" onClick={handleDiscount}>Discount</button>
          <button className="hold-btn" onClick={handleHoldOrder}>Hold Order</button>
        </div>
        {holdCart.length > 0 && (
          <button className="hold-btn" onClick={handleRestoreOrder}>Restore Held Order</button>
        )}
        <button className="pay-btn">Proceed to Pay (${finalTotal > 0 ? finalTotal.toFixed(2) : "0.00"})</button>
      </aside>
    </div>
  );
};

export default Home;
