const Billing = require("../../Model/Billing/BillingModel");
const cusmodel = require("../../Model/cusModel/cusModel"); //***add customer model



// Get all bills
// const getAllBills = async (req, res, next) => {
//     let bills;
//     try {
//         bills = await Billing.find();
//     } catch (err) {
//         console.error(err);
//         return res.status(500).json({ message: "Server error" });
//     }

//     if (!bills || bills.length === 0) {
//         return res.status(404).json({ message: "No bills found" });
//     }

//     return res.status(200).json({ bills });
// };

// Get all bills
const getAllBills = async (req, res, next) => {
    let bills;
    try {
        bills = await Billing.find()
            .populate("customerId", "Cname Cphone"); //***populate customer details
        // console.log(bills);
        
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }

    if (!bills || bills.length === 0) {
        return res.status(404).json({ message: "No bills found" });
    }

    return res.status(200).json({ bills });
};

// Add a new bill
const addBills = async (req, res, next) => {
    const {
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
        customerId,//* */ //** */
        status,
    } = req.body;

    let bill;

    try {
        // Find the last bill to get the number
        const lastBill = await Billing.findOne().sort({ _id: -1 }); // latest bill
        const customer_id = await cusmodel.findById(customerId); //***get customer by id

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
            customerId: customer_id ? customer_id._id : null, //** */ Associate customer if exists
            status,
        });


        await bill.save();
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }

    if (!bill) {
        return res.status(404).json({ message: "Unable to add bill" });
    }

    return res.status(200).json({ bill });
};


// Get bill by ID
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

//Update details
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
        customerId,//** */ //** */
        status,
    } = req.body;
    

    let bills;

    try {
        bills = await Billing.findByIdAndUpdate(id,
            {billNumber: billNumber, date: date, cashierId: cashierId, orderType: orderType, tableNumber: tableNumber, items: items, subtotal: subtotal, discount: discount, tax: tax, totalAmount: totalAmount, paymentMethod: paymentMethod, amountPaid: amountPaid, changeDue: changeDue, customerId: customerId, status: status});
            bills = await bill.save();
    }catch(err) {
        console.log(err);
    }
    if (!bills) {
        return res.status(404).json({ message: "Unable to update user details" });
    }

    return res.status(200).json({ bills });

};

// Delete bill details

const deletebill = async (req, res, next) => {
    const id = req.params.id;

    let bill;

    try{
        bill = await Billing.findByIdAndDelete(id)
    }catch (err){
        console.log(err);
    }
    if (!bill) {
        return res.status(404).json({ message: "Unable to delete" });
    }

    return res.status(200).json({ bill});
}



// Export functions
module.exports = {
    getAllBills,
    addBills,
    getById,
    updatebill,
    deletebill,
};
