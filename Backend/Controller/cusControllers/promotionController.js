const Promotion = require("../../Model/cusModel/promotionModel");

// ✅ Create new promotion
// ✅ Add Promotion (with file upload)
const addPromotion = async (req, res) => {
  try {
    const { title, desc, price, oldPrice } = req.body;
    const image = req.file ? req.file.filename : null;

    const promo = new Promotion({
      title,
      desc,
      price,
      oldPrice,
      image,
    });

    await promo.save();
    res.status(201).json({ message: "Promotion added successfully", promo });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// ✅ Get all promotions
const getPromotions = async (req, res) => {
  try {
    const promotions = await Promotion.find().sort({ createdAt: -1 });
    res.status(200).json(promotions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ Get promotion by ID
const getPromotionById = async (req, res) => {
  try {
    const promo = await Promotion.findById(req.params.id);
    if (!promo) return res.status(404).json({ message: "Promotion not found" });
    res.json(promo);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ Update promotion
const updatePromotion = async (req, res) => {
  try {
    const { title, desc, price, oldPrice } = req.body;
    const updatedData = { title, desc, price, oldPrice };

    if (req.file) {
      updatedData.image = req.file.filename;
    }

    const updated = await Promotion.findByIdAndUpdate(
      req.params.id,
      updatedData,
      { new: true }
    );

    if (!updated)
      return res.status(404).json({ message: "Promotion not found" });

    res.json({ message: "Promotion updated", updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ Delete promotion
const deletePromotion = async (req, res) => {
  try {
    const deleted = await Promotion.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Promotion not found" });
    res.json({ message: "Promotion deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  addPromotion,
  getPromotions,
  getPromotionById,
  updatePromotion,
  deletePromotion,
};