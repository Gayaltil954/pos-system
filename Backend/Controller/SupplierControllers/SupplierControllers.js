const Supplier = require("../../Model/SupplierModel/SupplierModel");
const { sendEmail } = require("../../services/emailService"); // <-- create this service

// Get all suppliers
const getAllSuppliers = async (req, res, next) => {
    
    try {
        
        const suppliers = await Supplier.find();
        if (!suppliers || suppliers.length === 0) {
            return res.status(404).json({ message: "No suppliers found" });
        }
        return res.status(200).json({ suppliers });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
};

// Add a new supplier
const addSupplier = async (req, res, next) => {
    
    const {
        supplierName,
        contactPerson,
        phoneNumber,
        email,
        address,
        productsSupplied,
        paymentTerms,
        accountBalance,
        status,
        notes,
    } = req.body;

    try {
        const supplier = new Supplier({
            supplierName,
            contactPerson,
            phoneNumber,
            email,
            address,
            productsSupplied,
            paymentTerms,
            accountBalance,
            status,
            notes,
        });

        await supplier.save();

              // ✅ Send email if provided
    if (email) {
      await sendEmail(
        email,
        "Your Receipt - CafePOS ☕",
        "Thank you for your payment!",
        `
        <h2>Subject: 🎉 Welcome to Our Supplier Network</h2>
        <p>Dear ${supplierName},</p>
        <p>

            This is to confirm that you have been successfully added as a supplier in our system.  

            We’re excited to work with you and look forward to a great partnership ahead.  

            Best regards,  
            [CafePos] Team  
            </p>
            <p>📧 [pos518266@gmail.com] | 📞 [0741535655]</p>
       
        `
      );
    }

        return res.status(201).json({ supplier });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
};

// Get supplier by ID
const getSupplierById = async (req, res, next) => {
    const { id } = req.params;
    try {
        const supplier = await Supplier.findById(id);
        if (!supplier) {
            return res.status(404).json({ message: "Supplier not found" });
        }
        return res.status(200).json({ supplier });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
};

// Update Supplier Details
const updateSupplier = async (req, res, next) => {
    const { id } = req.params;
    const {
        supplierName,
        contactPerson,
        phoneNumber,
        email,
        address,
        productsSupplied,
        paymentTerms,
        accountBalance,
        status,
        notes,
    } = req.body;

    try {
        const supplier = await Supplier.findByIdAndUpdate(
            id,
            {
                supplierName,
                contactPerson,
                phoneNumber,
                email,
                address,
                productsSupplied,
                paymentTerms,
                accountBalance,
                status,
                notes,
                updatedAt: Date.now(),
            },
            { new: true, runValidators: true }
        );

        if (!supplier) {
            return res.status(404).json({ message: "Supplier not found" });
        }

        return res.status(200).json({ supplier });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
};

// Delete Supplier
const deleteSupplier = async (req, res, next) => {
    const { id } = req.params;
    try {
        const supplier = await Supplier.findByIdAndDelete(id);
        if (!supplier) {
            return res.status(404).json({ message: "Supplier not found" });
        }
        return res.status(200).json({ message: "Supplier deleted successfully" });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
};

// Export functions
module.exports = {
    getAllSuppliers,
    addSupplier,
    getSupplierById,
    updateSupplier,
    deleteSupplier,
};
