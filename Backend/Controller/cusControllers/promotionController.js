const Promotion = require("../../Model/cusModel/promotionModel");
const nodemailer = require("nodemailer");
const Customer = require("../../Model/cusModel/cusModel");

const path = require("path");
const fs = require("fs"); // ✅ Add this line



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

// POST /api/promotion/sendEmails


const sendPromotionEmails = async (req, res) => {
  const { promotionIds, customerIds } = req.body;
  // console.log("📨 customerIds received:", customerIds);

  try {
    const promotions = await Promotion.find({ _id: { $in: promotionIds } });
    let customers = [];

    

if (customerIds === "all") {
  customers = await Customer.find();
} else {
  const customerIdArray = Array.isArray(customerIds)
    ? customerIds
    : [customerIds];

  // ✅ Filter only valid ObjectIds (length 24)
  const validIds = customerIdArray.filter(id => id.length === 24); 

  // or safer: const validIds = customerIdArray.filter(id => mongoose.Types.ObjectId.isValid(id));

  if (validIds.length > 0) {
    customers = await Customer.find({ _id: { $in: validIds } });
  } else {
    customers = []; // no valid ids, return empty
  }
}

console.log(customers);

    console.log("✅ Found customers:", customers.map(c => c.Cemail));

    // ✅ Mail transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: "nimadewapura@gmail.com",
        pass: "hawp bxko xxyd cphe", // Gmail app password
      },
    });

    // ✅ Build attachments + HTML
    let attachments = [];
    let promoCardsHTML = "";

    promotions.forEach((promo, index) => {
      const imagePath = path.join(__dirname, "../../uploadPromo", promo.image);

      if (fs.existsSync(imagePath)) {
        attachments.push({
          filename: promo.image,
          path: imagePath,
          cid: `promo${index}@Cafe`, // ✅ consistent CID
        });
      } else {
        console.warn(`⚠️ Image not found at: ${imagePath}`);
      }

      promoCardsHTML += `
        <div style="background:#fff;border-radius:10px;box-shadow:0 2px 6px rgba(0,0,0,0.15);
                    margin:15px auto;padding:15px;max-width:600px;">
          <img src="cid:promo${index}@Cafe"
               alt="${promo.title}"
               style="width:100%;height:220px;object-fit:cover;border-radius:8px;" />
          <h2 style="color:#333;margin-top:10px;">${promo.title}</h2>
          <p style="color:#555;">${promo.desc}</p>
          <div style="margin-top:10px;">
            <span style="color:#2ecc71;font-size:18px;font-weight:bold;">Rs. ${promo.price}</span>
            <span style="color:#888;text-decoration:line-through;margin-left:10px;">Rs. ${promo.oldPrice}</span>
          </div>
        </div>
      `;
    });

    const emailHTML = `
      <div style="font-family:Arial, sans-serif; background:#f4f4f4; padding:20px;">
        <div style="text-align:center;margin-bottom:20px;">
          <h1 style="color:#ff6b6b;">🔥 POS Cafe Promotions</h1>
          <p style="font-size:16px;color:#333;">Enjoy our latest offers just for you!</p>
        </div>
        ${promoCardsHTML}
        <div style="text-align:center;margin-top:30px;">
          <p style="font-size:14px;color:#888;">Thank you for being a valued customer 💖</p>
          <p style="font-size:13px;color:#aaa;">POS Cafe </p>
        </div>
      </div>
    `;

    // ✅ Send to each selected customer
    for (const customer of customers) {
      const mailOptions = {
        from: '"POS Cafe" <nimadewapura@gmail.com>',
        to: customer.Cemail,
        subject: "🎁 Special Promotions Just for You!",
        html: emailHTML,
        attachments,
      };

      await transporter.sendMail(mailOptions);
      console.log(`✅ Email sent to ${customer.Cemail}`);
    }

    res.status(200).json({
      message: "✅ Emails sent successfully with embedded images",
    });
  } catch (err) {
    console.error("❌ Email sending error:", err);
    res.status(500).json({
      message: "Error sending promotion emails",
      error: err.message,
    });
  }
};


module.exports = {
  addPromotion,
  getPromotions,
  getPromotionById,
  updatePromotion,
  deletePromotion,
  sendPromotionEmails,
};