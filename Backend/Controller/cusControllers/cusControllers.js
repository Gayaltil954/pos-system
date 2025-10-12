//cusController.js
const { json } = require("express");
const mongoose = require("mongoose");
const Customer = require("../../Model/cusModel/cusModel.js");
const Billing = require("../../Model/Billing/BillingModel.js");
const Promotion = require("../../Model/cusModel/promotionModel"); // ✅ import Promotion model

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

      // await transporter.sendMail(mailOptions);
    }
    return res.status(200).json({
      // message: "Points updated and email sent successfully",
      // customer
    });
  } catch (err) {
    // console.error("Error updating points:", err);
    // return res.status(500).json({ message: "Internal server error", error: err.message });
  }
};

const sendPromotionEmail = async (req, res) => {
  const { customerId } = req.body; // pass customerId from frontend

  try {
    if (!customerId) return res.status(400).json({ message: "customerId is required" });

    // Find customer
    const customer = await Customer.findById(customerId);
    if (!customer) return res.status(404).json({ message: "Customer not found" });

    // Find bills for this customer
    const bills = await Billing.find({ customerId }).populate("customerId");

    // Calculate most bought item
    const itemCount = {};
    bills.forEach((bill) => {
      bill.items.forEach((item) => {
        itemCount[item.itemName] = (itemCount[item.itemName] || 0) + item.quantity;
      });
    });

    const sortedItems = Object.entries(itemCount)
      .map(([name, quantity]) => ({ name, quantity }))
      .sort((a, b) => b.quantity - a.quantity);

    const topItem = sortedItems[0] || { name: "Special Promotion" };

    // Generate email HTML
   const htmlBody = `
  <div style="font-family: Arial, sans-serif; color: #333; padding: 20px; background: #f9fafb; border-radius: 8px; max-width: 480px; margin: auto; box-shadow: 0 4px 10px rgba(0,0,0,0.08);">
    <h2 style="color: #1f2937;">Hello ${customer.Cname} 👋,</h2>

    <p style="font-size: 16px; line-height: 1.6;">
      We wanted to share one of our favorites with you — 
      <strong style="color: #2563eb;">${topItem.name}</strong>! 
      It’s one of the most loved items at our café.
    </p>

    <div style="background: #f0fdf4; border-left: 5px solid #22c55e; padding: 12px 16px; border-radius: 6px; margin: 16px 0;">
      <p style="margin: 0; font-size: 16px; font-weight: 600; color: #166534;">
         Come by and enjoy ${topItem.name} at our café!
      </p>
    </div>

    <p style="font-size: 15px; line-height: 1.6;">
      We’d love to see you soon. Visit us to experience the taste that keeps everyone coming back!
    </p>

    <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;">

    <p style="font-size: 14px; color: #6b7280;">
      Thank you for being a part of our café family. Your support means the world to us!
    </p>

    <p style="font-size: 14px; color: #6b7280; margin-top: 8px;">
      💙 – Cafe POS
    </p>
  </div>
`;



    // Send email
    if (customer.Cemail) {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: "nimadewapura@gmail.com",
          pass: "hawp bxko xxyd cphe", // your app password
        },
      });

      await transporter.sendMail({
        from: '"Cafe POS" <lakshani@gmail.com>',
        to: customer.Cemail,
        subject: `Special Promotion: ${topItem.name}`,
        html: htmlBody,
      });
    }

    res.status(200).json({ message: "Promotion email sent successfully", topItem });
  } catch (err) {
    console.error("Error sending promotion email:", err);
    res.status(500).json({ message: "Internal server error", error: err.message });
  }
};
// cusController.js
// Get Promotion Preview (same style as sendPromotionEmail)
const getPromotionPreview = async (req, res) => {
  const { customerId } = req.body;

  try {
    if (!customerId) return res.status(400).json({ message: "customerId is required" });

    // Find customer
    const customer = await Customer.findById(customerId);
    if (!customer) return res.status(404).json({ message: "Customer not found" });

    // Find bills and calculate most purchased item
    const bills = await Billing.find({ customerId });
    const itemCount = {};

    bills.forEach((bill) => {
      bill.items.forEach((item) => {
        itemCount[item.itemName] = (itemCount[item.itemName] || 0) + item.quantity;
      });
    });

    const sortedItems = Object.entries(itemCount)
      .map(([name, quantity]) => ({ name, quantity }))
      .sort((a, b) => b.quantity - a.quantity);

    const topItem = sortedItems[0] || { name: "Special Promotion" };

    // Same design as sendPromotionEmail
    const html = `
      <div style="font-family: Arial, sans-serif; color: #333; padding: 20px; background: #f9fafb; border-radius: 8px; max-width: 480px; margin: auto; box-shadow: 0 4px 10px rgba(0,0,0,0.08);">
        <h2 style="color: #1f2937;">Hello ${customer.Cname} 👋,</h2>

        <p style="font-size: 16px; line-height: 1.6;">
          We wanted to share one of our favorites with you — 
          <strong style="color: #2563eb;">${topItem.name}</strong>! 
          It’s one of the most loved items at our café.
        </p>

        <div style="background: #f0fdf4; border-left: 5px solid #22c55e; padding: 12px 16px; border-radius: 6px; margin: 16px 0;">
          <p style="margin: 0; font-size: 16px; font-weight: 600; color: #166534;">
             Come by and enjoy ${topItem.name} at our café!
          </p>
        </div>

        <p style="font-size: 15px; line-height: 1.6;">
          We’d love to see you soon. Visit us to experience the taste that keeps everyone coming back!
        </p>

        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;">

        <p style="font-size: 14px; color: #6b7280;">
          Thank you for being a part of our café family. Your support means the world to us!
        </p>

        <p style="font-size: 14px; color: #6b7280; margin-top: 8px;">
          💙 – Cafe POS
        </p>
      </div>
    `;

    res.status(200).json({ html, topItem });
  } catch (err) {
    console.error("Error generating promotion preview:", err);
    res.status(500).json({ message: "Failed to generate preview", error: err.message });
  }
};

// ✅ Get all customers with their transaction (bill) history
const getAllCustomersWithTransactions = async (req, res) => {
  try {
    // Get all customers
    const customers = await Customer.find();

    if (!customers || customers.length === 0) {
      return res.status(404).json({ message: "No customers found" });
    }

    // For each customer, find all their bills
    const customersWithBills = await Promise.all(
      customers.map(async (customer) => {
        const bills = await Billing.find({ customerId: customer._id }).lean();

        return {
          _id: customer._id,
          Cname: customer.Cname,
          Cemail: customer.Cemail,
          Cphone: customer.Cphone,
          loyaltyPoints: customer.loyaltyPoints,
          pointHistory: customer.pointHistory,
          bills: bills.map((bill) => ({
            _id: bill._id,
            billNumber: bill.billNumber,
            date: bill.date,
            totalAmount: bill.totalAmount,
            items: bill.items,
            paymentMethod: bill.paymentMethod,
          })),
        };
      })
    );

    res.status(200).json(customersWithBills);
  } catch (err) {
    console.error("Error fetching customers with transactions:", err);
    res.status(500).json({ message: "Server error", error: err.message });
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
  getBillsByCustomerId,
  sendPromotionEmail,
  getPromotionPreview,
  getAllCustomersWithTransactions,
};