const Customer = require("../../Model/cusModel/cusModel.js");

// Controller functions
const getAllCustomers = async (req, res) => {
  try {
    const customers = await Customer.find();
    res.json(customers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const insertCustomer = async (req, res) => {
  try {
    const newCustomer = new Customer(req.body);
    
    await newCustomer.save();
    console.log(newCustomer);
    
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


//exports
module.exports = {
  getAllCustomers,
  insertCustomer,
  getCustomerById,
  updateCustomer,
  deleteCustomer
};
