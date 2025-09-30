import React from "react";
import "./CusPromotion.css";
import CusNavi from "../Navigation/CusNavi";

const promotions = [
  {
    id: 1,
    title: "Buy 1 Get 1 Free",
    desc: "Get a free coffee with every sandwich order.",
    price: "$15.00",
    oldPrice: "$25.00",
    image: "https://via.placeholder.com/150",
  },
  {
    id: 2,
    title: "Weekend Special",
    desc: "Flat 20% off on all desserts this weekend.",
    price: "$25.00",
    oldPrice: "$30.00",
    image: "https://via.placeholder.com/150",
  },
  {
    id: 3,
    title: "Happy Hours",
    desc: "Get smoothies at half price from 3 PM - 5 PM.",
    price: "$10.00",
    oldPrice: "$20.00",
    image: "https://via.placeholder.com/150",
  },
];

const CusPromotion = () => {
  return (
    <div className="promotion-page">
      <CusNavi />
      <div className="promotion-header">
        <span className="promo-badge">🔥 Hot Deals</span>
        <h1>Exclusive Promotions Just for You</h1>
        <p>
          Discover special offers and limited-time discounts available at our
          cafe. Save more while enjoying your favorites!
        </p>
      </div>

      <div className="promotion-cards">
        {promotions.map((promo) => (
          <div key={promo.id} className="promo-card">
            <img src={promo.image} alt={promo.title} />
            <h3>{promo.title}</h3>
            <p>{promo.desc}</p>
            <div className="promo-prices">
              <span className="new-price">{promo.price}</span>
              <span className="old-price">{promo.oldPrice}</span>
            </div>
            <button className="buy-now">Buy Now</button>
          </div>
        ))}
      </div>
    </div>
  );
};




export default CusPromotion;

