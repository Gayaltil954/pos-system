//cusController.js
const { json } = require("express");
const mongoose = require("mongoose");
const Customer = require("../../Model/cusModel/cusModel.js");
const Billing = require("../../Model/Billing/BillingModel.js");

// Get bills by customerId
const getBillsByCustomerId = async (req, res) => {
  try {
    const { customerId } = req.body;

    if (!customerId) {
      return res.status(400).json({ message: "customerId is required" });
    }

    // Find bills and populate customer details
    const bills = await Billing.find({ customerId }).populate("customerId");

    if (!bills || bills.length === 0) {
      return res.status(404).json({ message: "No bills found for this customer." });
    }

    res.status(200).json(bills);
  } catch (err) {
    console.error("Error fetching bills by customerId:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

//get all function
const getAllCustomers = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10; // default 10
    const customers = (await Customer.find().limit(limit));
    res.json(customers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
//insert function 
const insertCustomer = async (req, res) => {
  try {
    const newCustomer = new Customer(req.body);
    
     await newCustomer.save();
    // console.log(newCustomer);
    
    res.status(201).json(newCustomer);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

//Get by ID
const getCustomerById = async (req, res,next) => {
  const cid = req.params.cid;

  let customer;

  try {
    customer = await Customer.findById(cid);
  } catch (err) {
    console.log(err);
  }
  //not available customer
  if(!customer){
    return res.status(404).json({ message: "Customer not found" });
  
  }
  return res.status(200).json({ customer });
};
//Get By phone
const getCustomerByPhone = async (req, res, next) => {
  const phone = req.body.Cphone;
  
  let customer;

  try {
    customer = await Customer.findOne({ Cphone: phone });
  } catch (err) {
    console.log(err);
  }

  if (!customer) {
    return res.status(404).json({ message: "Customer not found" });
  }

  return res.status(200).json({ customer });
};

//Update customer
const updateCustomer = async (req, res, next) => {
  const cid = req.params.cid;
  let customer;

  try {
    customer = await Customer.findById(cid);
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Something went wrong" });
  }

  if (!customer) {
    return res.status(404).json({ message: "Customer not found" });
  }

  // Update fields with request body
  customer.Cname = req.body.Cname;
  customer.Cemail = req.body.Cemail;
  customer.Cphone = req.body.Cphone;

  try {
    await customer.save();
    return res.status(200).json(customer);
  } catch (err) {
    console.log(err);
    return res.status(400).json({ message: err.message });
  }
};

//Delete User Details 
const deleteCustomer = async (req, res, next) => {
  const cid = req.params.cid;

  let customer;
  try {
    customer = await Customer.findById(cid);
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    await customer.deleteOne(); // ✅ instead of remove()

    return res.status(200).json({ message: "Customer deleted successfully" });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: err.message });
  }
};
const nodemailer = require("nodemailer");
const JSONTransport = require("nodemailer/lib/json-transport/index.js");

const addPoint = async (req, res) => {
  const { Cphone, billId, billTotal } = req.body;

  try {
    if (!Cphone || !billId || billTotal == null) {
      return res.status(400).json({ message: "Cphone, billId, and billTotal are required" });
    }

    const customer = await Customer.findOne({ Cphone });

    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    const pointsToAdd = Math.floor(Number(billTotal) / 10);
    customer.loyaltyPoints += pointsToAdd;

    if (!Array.isArray(customer.pointHistory)) {
      customer.pointHistory = [];
    }

    customer.pointHistory.push({
      billId,
      billTotal: Number(billTotal),
      pointsAdded: pointsToAdd,
      date: new Date()
    });

    await customer.save();
//api key 6dea708f210d637bee423f8161f57453
    // Send email
    if (customer.Cemail) {
      let transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: "nimadewapura@gmail.com", // Your email
          pass: "hawp bxko xxyd cphe"  // Your email password or app password
        }
      });


      let mailOptions = {
        from: "nimadewapura@gmail.com",
        to: customer.Cemail,
        subject: "Loyalty Points Added",
        html: `
          <h3>Hello ${customer.Cname},</h3>
          <p>You have earned <strong>${pointsToAdd} points</strong> from your recent purchase (Bill ID: ${billId}).</p>
          <p>Your total loyalty points are now: <strong>${customer.loyaltyPoints}</strong>.</p>
          <p>Thank you for shopping with us!</p>
        `
      };

      await transporter.sendMail(mailOptions);
    }
    return res.status(200).json({
      message: "Points updated and email sent successfully",
      customer
    });
  } catch (err) {
    console.error("Error updating points:", err);
    return res.status(500).json({ message: "Internal server error", error: err.message });
  }
};



//exports
module.exports = {
  getAllCustomers,
  insertCustomer,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
  getCustomerByPhone,
  addPoint,
  getBillsByCustomerId
};



//for api details/*

// for get customer loyaltyPoints
// requst type post
// url http://localhost:5000/customers/cusSearch
// body raw JSONTransport
// {
//     "Cphone":"0776623146"
// }

// for add loyalty points
// requst type post
// usrl http://localhost:5000/customers/addPoint
// body raw JSON
// {
//   "Cphone": "0776623146",
//   "billId": "BILL-2025-0002",
//   "billTotal": 1000
// }

