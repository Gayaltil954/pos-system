const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const billingSchema = new Schema({
     billNumber: {
        type: String, // e.g., "BILL-0001"
        required: true,
        unique: true
    },
    date: {
        type: Date,
        default: Date.now
    },
    cashierId: {
        type: String, // or ObjectId if linked to Employee model
        required: true
    },
    orderType: {
        type: String,
        enum: ["Dine-in", "Takeaway", "Delivery"],
        default: "Dine-in"
    },
    tableNumber: {
        type: String, // only if dine-in
        default: null
    },
    items: [
        {
            itemId: { type: String, required: true }, // link to Inventory/Menu
            itemName: { type: String, required: true },
            quantity: { type: Number, required: true },
            unitPrice: { type: Number, required: true },
            lineTotal: { type: Number, required: true }
        }
    ],
    subtotal: {
        type: Number,
        required: true
    },
    discount: {
        type: Number,
        default: 0
    },
    tax: {
        type: Number,
        default: 0
    },
    totalAmount: {
        type: Number,
        required: true
    },
    paymentMethod: {
        type: String,
        enum: ["Cash", "Card", "Digital Wallet", "Other"],
        required: true
    },
    amountPaid: {
        type: Number,
        required: true
    },
    changeDue: {
        type: Number,
        default: 0
    },

   
    // ✅ Proper reference
    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "cusmodel",
        default: null
    },
      
    status: {
        type: String,
        enum: ["Pending", "Paid", "Canceled"],
        default: "Pending"
    },
    notes: {
        type: String,
        default: ""
    }
});

module.exports = mongoose.model(
    "BillingModel",//file name
    billingSchema //function name
)