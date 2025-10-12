const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const {
  addPromotion,
  getPromotions,
  getPromotionById,
  updatePromotion,
  deletePromotion,
} = require("../../Controller/cusControllers/promotionController");

// Configure Multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploadPromo/"); // Folder where files are stored
  },
  filename: (req, file, cb) => {
    cb(
      null,
      file.fieldname + "-" + Date.now() + path.extname(file.originalname)
    );
  },
});

const upload = multer({ storage });

// ✅ Routes
router.post("/add", upload.single("image"), addPromotion);
router.get("/", getPromotions);
router.get("/:id", getPromotionById);
router.put("/:id", upload.single("image"), updatePromotion);
router.delete("/:id", deletePromotion);


module.exports = router;