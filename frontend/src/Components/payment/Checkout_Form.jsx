import React, { useState, useEffect } from "react";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import axios from "axios";
import './payment.css';

const CheckoutForm = ({
  order,
  total,
  method,
  amount,
  customerEmail,
  holdId,
  setHoldId,
  setCartItems,
  setDiscount,
  setCoupon,
  setOrderType,
  setTableNumber,
  notes
}) => {
  const stripe = useStripe();
  const elements = useElements();

  const [paymentMethod, setPaymentMethod] = useState(method);
   const [loading, setLoading] = useState(false);

  useEffect(() => {
    setPaymentMethod(method); // update local state when prop changes
  }, [method]);

  const handlePay = async () => {
    if (!customerEmail || customerEmail.trim() === "") {
      alert("Customer email is required!");
      return;
    }

    const amountPaid = parseFloat(amount);
    if (isNaN(amountPaid) || amountPaid < total) {
      alert("Amount is insufficient!");
      return;
    }

      setLoading(true);

    try {
      if (paymentMethod === 'Card') {
        if (!stripe || !elements) {
          alert("Stripe has not loaded yet!");
          setLoading(false);
          return;
        }

        const { data } = await axios.post("http://localhost:5000/checkout", {
          amount: Math.round(total * 100),
          currency: "usd",
          userId: order.userId,
        });

        const clientSecret = data.clientSecret;

        const result = await stripe.confirmCardPayment(clientSecret, {
          payment_method: {
            card: elements.getElement(CardElement),
            billing_details: { email: customerEmail },
          },
        });

        if (result.error) {
          alert("Payment failed: " + result.error.message);
          setLoading(false);
          return;
        }

        if (result.paymentIntent.status === "succeeded") {
          alert("Payment successful!");
          await saveOrder(result.paymentIntent.id, amountPaid);
        }
      } else {
        // Cash / UPI
        await saveOrder(null, amountPaid);
      }
    } catch (err) {
      console.error(err);
      alert("Payment or order processing failed!");
    } finally {
      setLoading(false); // ✅ stop loading
    }
  };

  const saveOrder = async (stripePaymentId = null, amountPaid) => {
    const updatedOrder = {
      ...order,
      paymentMethod,
      amountPaid,
      changeDue: amountPaid - total,
      status: "Paid",
      notes,
    };

    const payload = {
      ...updatedOrder,
      email: customerEmail,
      stripePaymentId,
    };

    try {
      await axios.post("http://localhost:5000/billing", payload);

      if (holdId) {
        await axios.delete(`http://localhost:5000/hold-orders/${holdId}`);
        setHoldId(null);
      }

      setCartItems([]);
      setDiscount(0);
      setCoupon(null);
      setOrderType("Takeaway");
      setTableNumber("");
    } catch (err) {
      console.error(err);
      alert("Failed to save order!");
    }
  };


  return (
    <div>
      {/* Only show CardElement if payment method is Card */}
      {paymentMethod === 'Card' && (
        <div style={{ margin: "20px 0", padding: "10px", border: "1px solid #ccc" }}>
          <CardElement />
        </div>
      )}

      <button
        onClick={handlePay}
        disabled={(paymentMethod === 'Card' && !stripe) || loading} 
        className="pay-btn"
      >
        {loading ? "Processing..." : `Proceed to Pay $${total.toFixed(2)}`}
      </button>
    </div>
  );
};

export default CheckoutForm;
