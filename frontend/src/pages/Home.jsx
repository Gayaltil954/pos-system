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

  // Add item to cart - increment quantity if item already exists
  const handleAddToCart = (product) => {
    setCartItems((prev) => {
      // Check if item already exists in cart using _id as unique identifier
      const existingItemIndex = prev.findIndex(
        (item) => item._id && product._id && item._id === product._id
      );

      if (existingItemIndex > -1) {
        // Item exists - increment quantity
        const updatedCart = [...prev];
        updatedCart[existingItemIndex] = {
          ...updatedCart[existingItemIndex],
          qty: (updatedCart[existingItemIndex].qty || 1) + 1
        };
        return updatedCart;
      } else {
        // New item - add with quantity 1
        return [...prev, { ...product, qty: 1 }];
      }
    });
  };

  // Remove item from cart
  const handleRemoveFromCart = (index) => {
    setCartItems((prev) => prev.filter((_, i) => i !== index));
  };

  // Update item quantity in cart
  const handleUpdateQuantity = (index, newQuantity) => {
    if (newQuantity <= 0) {
      // If quantity is 0 or less, remove the item
      handleRemoveFromCart(index);
      return;
    }

    setCartItems((prev) => {
      const updatedCart = [...prev];
      updatedCart[index] = {
        ...updatedCart[index],
        qty: newQuantity
      };
      return updatedCart;
    });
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
        onUpdateQuantity={handleUpdateQuantity}
        orderType={orderType}
        setOrderType={setOrderType}
        tableNumber={tableNumber}
        setTableNumber={setTableNumber}
      />
    </div>
  );
};

export default Home;
