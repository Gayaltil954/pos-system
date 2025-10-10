// EmployeeModel.js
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
    // Fingerprint template ID assigned to the sensor (unique per employee)
    fingerprintId: {
        type: Number,
        unique: true,
        sparse: true
    },
    // When true, ESP32 should enroll this employee's fingerprint
    enrollPending: {
        type: Boolean,
        default: true
    }
});

module.exports = mongoose.model('EmployeeModel', EmployeeSchema);
