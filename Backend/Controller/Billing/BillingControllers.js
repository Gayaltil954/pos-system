const Billing = require("../../Model/Billing/BillingModel");
const cusmodel = require("../../Model/cusModel/cusModel"); // ✅ customer model
const { sendEmail } = require("../../services/emailService"); // ✅ email service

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
const addBills = async (req, res, next) => {
    const { email, customerId, ...orderData } = req.body;

    let bill;

    try {
        // Find the last bill to get the number
        const lastBill = await Billing.findOne().sort({ _id: -1 }); // latest bill
        const customer = customerId ? await cusmodel.findById(customerId) : null; // get customer if provided

        let lastNumber = 0;
        if (lastBill && lastBill.billNumber) {
            // Extract numeric part from BILL-xxxx
            lastNumber = parseInt(lastBill.billNumber.split("-")[1], 10);
        }

        // Increment by 1 and pad with zeros
        const newBillNumber = `BILL-${String(lastNumber + 1).padStart(4, "0")}`;

        // Create new bill
        bill = new Billing({
            billNumber: newBillNumber,
            ...orderData,
            customerId: customer ? customer._id : null, // associate customer if exists
        });

        await bill.save();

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
                    <p><strong>Total:</strong> ${bill.totalAmount}</p>
                    <p><strong>Amount Paid:</strong> ${bill.amountPaid}</p>
                    <p><strong>Change Due:</strong> ${bill.changeDue}</p>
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
        message: "Bill added successfully" + (email ? " and email sent" : ""),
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
