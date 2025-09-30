// CusPromotion.jsx
import React from "react";

const cusPromoUp = () => {
  return (
    <div className="cusPromoUp-container">
      <h2>Our Special Promotions</h2>
      <iframe
        src="/promotions.html"   // <-- your static promotions HTML page
        title="Promotions"
        width="100%"
        height="600px"
        style={{ border: "1px solid #ddd", borderRadius: "8px" }}
      />
    </div>
  );
};

export default cusPromoUp;
