import React, { useState } from "react";
import NavigationM from "../Components/NavigationM";
import Item from "../Components/Item";
import Cart from "../Components/Cart";
import "./Home.css";

const Home = () => {
  const [cartItems, setCartItems] = useState([]);
  const [holdCart, setHoldCart] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [coupon, setCoupon] = useState(null);

  // Add item to cart
  const handleAddToCart = (product) => {
    setCartItems([...cartItems, product]);
  };

  // Remove item from cart
  const handleRemoveFromCart = (index) => {
    const updatedCart = cartItems.filter((_, i) => i !== index);
    setCartItems(updatedCart);
  };

  return (
    <div className="home-container">
      {/* Sidebar */}
      <NavigationM />

      {/* Products and search */}
      <Item
        cartItems={cartItems}
        setCartItems={setCartItems}
        onAddToCart={handleAddToCart}
      />

      {/* Cart */}
      <Cart
        cartItems={cartItems}
        setCartItems={setCartItems}
        holdCart={holdCart}
        setHoldCart={setHoldCart}
        discount={discount}
        setDiscount={setDiscount}
        coupon={coupon}
        setCoupon={setCoupon}
        onRemoveFromCart={handleRemoveFromCart} // ✅ Pass remove function
      />
    </div>
  );
};

export default Home;
