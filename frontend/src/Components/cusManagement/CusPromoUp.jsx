import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";

const CusPromoUp = () => {
  const location = useLocation();
  const customerId = location.state?.customerId; // pass from purchase page
  const [status, setStatus] = useState("");
  const [previewHTML, setPreviewHTML] = useState("");

  // Fetch promotion preview from backend
  useEffect(() => {
    const fetchPreview = async () => {
      if (!customerId) return;
      try {
        const res = await axios.post(
          "http://localhost:5000/customers/getPromotionPreview",
          { customerId }
        );
        setPreviewHTML(res.data.html); // backend should return generated HTML string
      } catch (err) {
        console.error(err);
        setPreviewHTML("<p>Failed to load preview.</p>");
      }
    };
    fetchPreview();
  }, [customerId]);

  const sendEmail = async () => {
    if (!customerId) return setStatus("Customer ID not found");
    try {
      const res = await axios.post(
        "http://localhost:5000/customers/sendPromotion",
        { customerId }
      );
      setStatus(res.data.message);
    } catch (err) {
      console.error(err);
      setStatus("Failed to send promotion");
    }
  };

  return (
    <div className="cusPromoUp-container">
      {/* Internal CSS */}
      <style>{`
        .cusPromoUp-container {
          max-width: 800px;
          margin: 40px auto;
          padding: 24px;
          background: #ffffff;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
        }

        .cusPromoUp-container h2 {
          font-size: 1.6rem;
          font-weight: 600;
          color: #1e293b;
          margin-bottom: 20px;
          text-align: center;
        }

        .cusPromoUp-container iframe {
          width: 100%;
          height: 420px;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          margin-bottom: 20px;
          background: #f8fafc;
        }

        .cusPromoUp-container button {
          display: block;
          width: 100%;
          max-width: 280px;
          padding: 12px 18px;
          background: #3b82f6;
          color: #fff;
          font-size: 1rem;
          font-weight: 500;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          transition: background 0.25s ease;
          margin: 0 auto 16px auto;
        }

        .cusPromoUp-container button:hover {
          background: #2563eb;
        }

        .cusPromoUp-container p {
          text-align: center;
          font-size: 0.95rem;
          margin-top: 12px;
        }

        .cusPromoUp-container p.success {
          color: #16a34a; /* green */
        }

        .cusPromoUp-container p.error {
          color: #dc2626; /* red */
        }
      `}</style>

      <h2>Promotion Preview</h2>

      {/* Preview iframe */}
      {previewHTML && (
        <iframe title="Promo Preview" srcDoc={previewHTML} />
      )}

      <button onClick={sendEmail}>
        Send Promotion to Customer
      </button>

      {/* status message with color */}
      {status && (
        <p className={status.toLowerCase().includes("fail") ? "error" : "success"}>
          {status}
        </p>
      )}
    </div>
  );
};

export default CusPromoUp;