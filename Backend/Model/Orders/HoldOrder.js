import mongoose from "mongoose";

const holdOrderSchema = new mongoose.Schema({
  date: {
    type: Date,
    default: Date.now
  },
  cashierId: {
    type: String,
    required: true
  },
  orderType: {
    type: String,
    enum: ["Dine-In", "Takeaway", "Delivery"], // optional, customize
    required: true
  },
  tableNumber: {
    type: String,
    default: null
  },
  items: [
    {
      name: { type: String, required: true },
      qty: { type: Number, required: true },
      price: { type: Number, required: true }
    }
  ]
}, { timestamps: true });

export default mongoose.model("HoldOrder", holdOrderSchema);
