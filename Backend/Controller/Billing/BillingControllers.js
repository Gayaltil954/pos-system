const Billing = require("../../Model/Billing/BillingModel");
const cusmodel = require("../../Model/cusModel/cusModel"); // ✅ customer model
const { sendEmail } = require("../../services/emailService"); // ✅ email service
const axios = require("axios"); // make sure this is imported at the top

// ✅ Get all bills (with customer info)
const getAllBills = async (req, res, next) => {
    let bills;
    try {
        bills = await Billing.find().populate("customerId", "Cname Cphone"); // populate customer details
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }

    if (!bills || bills.length === 0) {
        return res.status(404).json({ message: "No bills found" });
    }

    return res.status(200).json({ bills });
};

// ✅ Add a new bill (with loyalty customer + email)
// const addBills = async (req, res, next) => {
//     const { email, customerId, ...orderData } = req.body;

//     let bill;

//     try {
//         // Find the last bill to get the number
//         const lastBill = await Billing.findOne().sort({ _id: -1 }); // latest bill
//         const customer = customerId ? await cusmodel.findById(customerId) : null; // get customer if provided

//         let lastNumber = 0;
//         if (lastBill && lastBill.billNumber) {
//             // Extract numeric part from BILL-xxxx
//             lastNumber = parseInt(lastBill.billNumber.split("-")[1], 10);
//         }

//         // Increment by 1 and pad with zeros
//         const newBillNumber = `BILL-${String(lastNumber + 1).padStart(4, "0")}`;

//         // Create new bill
//         bill = new Billing({
//             billNumber: newBillNumber,
//             ...orderData,
//             customerId: customer ? customer._id : null, // associate customer if exists
//         });

//         await bill.save();

//         // ✅ Send email if provided
//         if (email) {
//             await sendEmail(
//                 email,
//                 "Your Receipt - CafePOS ☕",
//                 "Thank you for your payment!",
//                 `
//                     <h2>Receipt</h2>
//                     <p><strong>Bill Number:</strong> ${bill.billNumber}</p>
//                     <p><strong>Date:</strong> ${bill.date}</p>
//                     <p><strong>Order Type:</strong> ${bill.orderType}</p>
//                     <p><strong>Total:</strong> ${bill.totalAmount}</p>
//                     <p><strong>Amount Paid:</strong> ${bill.amountPaid}</p>
//                     <p><strong>Change Due:</strong> ${bill.changeDue}</p>
//                 `
//             );
//         }
//     } catch (err) {
//         console.error(err);
//         return res.status(500).json({ message: "Server error" });
//     }

//     if (!bill) {
//         return res.status(404).json({ message: "Unable to add bill" });
//     }

//     return res.status(200).json({
//         bill,
//         message: "Bill added successfully" + (email ? " and email sent" : ""),
//     });
// };



const addBills = async (req, res, next) => {
  const { email, customerId, ...orderData } = req.body;
  let bill;
  let customer; // ✅ declare outside try block
  try {
    // Find last bill number
    const lastBill = await Billing.findOne().sort({ _id: -1 });
    customer = customerId ? await cusmodel.findById(customerId) : null;

    let lastNumber = 0;
    if (lastBill && lastBill.billNumber) {
      lastNumber = parseInt(lastBill.billNumber.split("-")[1], 10);
    }

    // New bill number
    const newBillNumber = `BILL-${String(lastNumber + 1).padStart(4, "0")}`;

    // Create new bill
    bill = new Billing({
      billNumber: newBillNumber,
      ...orderData,
      customerId: customer ? customer._id : null,
    });

    await bill.save();

    // ✅ Automatically reserve table for Dine-In orders
    if (orderData.orderType === "Dine-In" && orderData.tableNumber) {
      try {
        const Table = require("../../Model/TableModel/Table");
        const table = await Table.findOne({ tableNumber: parseInt(orderData.tableNumber) });
        
        if (table) {
          // Update table status to occupied and link with this bill
          table.status = "occupied";
          table.currentOrderId = bill._id;
          await table.save();
          console.log(`✅ Table ${orderData.tableNumber} automatically reserved for bill ${newBillNumber}`);
        } else {
          console.log(`⚠️ Table ${orderData.tableNumber} not found in system`);
        }
      } catch (tableError) {
        console.error("Error updating table status:", tableError.message);
        // Don't fail the bill creation if table update fails
      }
    }

    // ✅ Calculate loyalty points
    const loyaltyPoints = Math.floor(bill.totalAmount / 10);

    // ✅ Add loyalty points to customer's record (if exists)
    if (customer && customer.Cphone) {
      try {
        await axios.post("http://localhost:5000/customers/addPoint", {
          Cphone: customer.Cphone,
          billId: bill.billNumber,
          billTotal: bill.totalAmount,
        });
        console.log(`Loyalty points added for ${customer.Cphone}`);
      } catch (loyaltyError) {
        console.error("Error adding loyalty points:", loyaltyError.message);
      }
    }

    // ✅ Send email if provided
    if (email) {
      await sendEmail(
        email,
        "Your Receipt - CafePOS ☕",
        "Thank you for your payment!",
        `
          <h2>Receipt</h2>
          <p><strong>Bill Number:</strong> ${bill.billNumber}</p>
          <p><strong>Date:</strong> ${bill.date}</p>
          <p><strong>Order Type:</strong> ${bill.orderType}</p>
          <p><strong>Total:</strong> Rs. ${bill.totalAmount.toFixed(2)}</p>
          <p><strong>Amount Paid:</strong> Rs. ${bill.amountPaid.toFixed(2)}</p>
          <p><strong>Change Due:</strong> Rs. ${bill.changeDue.toFixed(2)}</p>
          <hr>
          <p><strong>Loyalty Points Earned:</strong> ${loyaltyPoints} ⭐</p>
          ${
            customer
              ? `<p><strong>Customer:</strong> ${customer.Cname} (${customer.Cphone})</p>`
              : ""
          }
          <p>Thank you for being a valued customer!</p>
        `
      );
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }

  if (!bill) {
    return res.status(404).json({ message: "Unable to add bill" });
  }

  return res.status(200).json({
    bill,
    message:
      "Bill added successfully" +
      (email ? " and email sent" : "") +
      (customer && customer.Cphone ? " and loyalty points added" : ""),
  });
};


// ✅ Get bill by ID
const getById = async (req, res, next) => {
    const id = req.params.id;

    let bill;
    try {
        bill = await Billing.findById(id);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }

    if (!bill) {
        return res.status(404).json({ message: "Bill not found" });
    }

    return res.status(200).json({ bill });
};

// ✅ Update bill
const updatebill = async (req, res, next) => {
    const id = req.params.id;
    const {
        billNumber,
        date,
        cashierId,
        orderType,
        tableNumber,
        items,
        subtotal,
        discount,
        tax,
        totalAmount,
        paymentMethod,
        amountPaid,
        changeDue,
        customerId,
        status,
    } = req.body;

    let bills;
    try {
        // Get the old bill to check previous status
        const oldBill = await Billing.findById(id);
        
        bills = await Billing.findByIdAndUpdate(
            id,
            {
                billNumber,
                date,
                cashierId,
                orderType,
                tableNumber,
                items,
                subtotal,
                discount,
                tax,
                totalAmount,
                paymentMethod,
                amountPaid,
                changeDue,
                customerId,
                status,
            },
            { new: true }
        );

        // ✅ Automatically free table when bill is marked as "Completed" or "Paid"
        if (oldBill && orderType === "Dine-In" && tableNumber && 
            (status === "Completed" || status === "Paid") && 
            oldBill.status !== status) {
            try {
                const Table = require("../../Model/TableModel/Table");
                const table = await Table.findOne({ tableNumber: parseInt(tableNumber) });
                
                if (table && table.currentOrderId && table.currentOrderId.toString() === id) {
                    table.status = "available";
                    table.currentOrderId = null;
                    await table.save();
                    console.log(`✅ Table ${tableNumber} automatically freed after bill completion`);
                }
            } catch (tableError) {
                console.error("Error freeing table:", tableError.message);
            }
        }
    } catch (err) {
        console.log(err);
    }

    if (!bills) {
        return res.status(404).json({ message: "Unable to update bill details" });
    }

    return res.status(200).json({ bills });
};

// ✅ Delete bill
const deletebill = async (req, res, next) => {
    const id = req.params.id;

    let bill;
    try {
        bill = await Billing.findByIdAndDelete(id);

        // ✅ Automatically free table when bill is deleted (for Dine-In orders)
        if (bill && bill.orderType === "Dine-In" && bill.tableNumber) {
            try {
                const Table = require("../../Model/TableModel/Table");
                const table = await Table.findOne({ tableNumber: parseInt(bill.tableNumber) });
                
                if (table && table.currentOrderId && table.currentOrderId.toString() === id) {
                    table.status = "available";
                    table.currentOrderId = null;
                    await table.save();
                    console.log(`✅ Table ${bill.tableNumber} automatically freed after bill deletion`);
                }
            } catch (tableError) {
                console.error("Error freeing table:", tableError.message);
            }
        }
    } catch (err) {
        console.log(err);
    }

    if (!bill) {
        return res.status(404).json({ message: "Unable to delete" });
    }

    return res.status(200).json({ bill });
};

// ✅ Export functions
module.exports = {
    getAllBills,
    addBills,
    getById,
    updatebill,
    deletebill,
};
