// Backend/Model/Employee/EmployeeModel.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const EmployeeSchema = new Schema({
    firstName: {
        type: String,
        required: true
    },
    lastName: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    position: {
        type: String,
        required: true
    },
    Employee_ID: {
        type: String,
        required: true,
        unique: true
    },
    age: {
        type: Number,
        required: true
    },
    address: {
        type: String,
        required: true
    },
    Add_Image: {
        type: String,
        required: true
    },
    qrCode: {
        type: String,
        required: true
    },
    basicSalary: {
        type: Number,
        required: true
    },
    otRate: {
        type: Number,
        required: true
    },
    joinDate: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

module.exports = mongoose.model('EmployeeModel', EmployeeSchema);