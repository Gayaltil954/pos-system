const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const productsSuppliedSchema = new Schema({
    productId: {
        type: String, // using string codes instead of ObjectId
        required: true,
        trim: true
    },
    productName: {
        type: String,
        required: true,
        trim: true
    },
    quantitySupplied: {
        type: Number,
        required: true,
        min: 1
    },
    unitPrice: {
        type: Number,
        required: true,
        min: 0
    },
    totalAmount: {
        type: Number,
        required: true,
        default: 0
    },
    supplyDate: {
        type: Date,
        default: Date.now
    }
});

// Auto-calculate totalAmount before save
productsSuppliedSchema.pre("save", function (next) {
    this.totalAmount = this.quantitySupplied * this.unitPrice;
    next();
});

const supplierSchema = new Schema({
    supplierName: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    contactPerson: {
        type: String,
        default: null,
        trim: true
    },
    phoneNumber: {
        type: String,
        required: true,
        validate: {
            validator: function (v) {
                return /^\d{10}$/.test(v); // exactly 10 digits
            },
            message: props => `${props.value} is not a valid phone number!`
        }
    },
    email: {
        type: String,
        required: true,
        match: [/\S+@\S+\.\S+/, "is invalid"],
        trim: true
    },
    address: {
        type: String,
        default: null,
        trim: true
    },
    productsSupplied: [productsSuppliedSchema],
    paymentTerms: {
        type: String,
        enum: ["COD", "Net 30", "Net 60", "Other"],
        default: "COD"
    },
    accountBalance: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ["Active", "Inactive", "Suspended"],
        default: "Active"
    },
    notes: {
        type: String,
        default: ""
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Middleware to auto-update `updatedAt` whenever supplier is updated
supplierSchema.pre("save", function (next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model("Supplier", supplierSchema);
