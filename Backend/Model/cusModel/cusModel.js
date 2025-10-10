//cusModel.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const customerSchema = new mongoose.Schema({
    Cname: { type: String, required: true },
    Cemail:{ type: String, required: true },
    Cphone: { type: String, required: true },
    loyaltyPoints: { type: Number, default: 0 }
});

module.exports = mongoose.model("cusmodel", customerSchema);
