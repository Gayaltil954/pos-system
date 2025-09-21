// frontend/src/pages/Home.jsx
import React from "react";
import NavigationM from "../Components/NavigationM";
import Item from "../Components/Item";
import Cart from "../Components/Cart";
import "./Home.css";

const Home = ({
  cartItems,
  setCartItems,
  discount,
  setDiscount,
  coupon,
  setCoupon,
  orderType,
  setOrderType,
  tableNumber,
  setTableNumber,
}) => {

  // Add item to cart
  const handleAddToCart = (product) => {
    setCartItems((prev) => [...prev, product]);
  };

  // Remove item from cart
  const handleRemoveFromCart = (index) => {
    setCartItems((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="home-container">
      {/* Navigation */}
      <NavigationM />

      {/* Item listing */}
      <Item
        cartItems={cartItems}
        setCartItems={setCartItems}
        onAddToCart={handleAddToCart}
      />

      {/* Cart / Checkout */}
      <Cart
        cartItems={cartItems}
        setCartItems={setCartItems}
        discount={discount}
        setDiscount={setDiscount}
        coupon={coupon}
        setCoupon={setCoupon}
        onRemoveFromCart={handleRemoveFromCart}
        orderType={orderType}
        setOrderType={setOrderType}
        tableNumber={tableNumber}
        setTableNumber={setTableNumber}
      />
    </div>
  );
};

export default Home;
