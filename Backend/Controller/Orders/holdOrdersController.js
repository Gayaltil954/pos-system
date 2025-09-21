import HoldOrder from "../../Model/Orders/HoldOrder.js";

// ✅ Create a new held order
export const createHoldOrder = async (req, res) => {
  try {
    const newOrder = new HoldOrder(req.body);
    console.log(newOrder);
    await newOrder.save();
    res.status(201).json(newOrder);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// ✅ Get all held orders
export const getAllHoldOrders = async (req, res) => {
  try {
    // Fetch all orders, no filtering by orderType
    const orders = await HoldOrder.find().sort({ date: -1 }); // latest orders first
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// ✅ Update a held order by ID
export const updateHoldOrder = async (req, res) => {
  try {
    const updatedOrder = await HoldOrder.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updatedOrder) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.json(updatedOrder);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// ✅ Delete a held order by ID
export const deleteHoldOrder = async (req, res) => {
  try {
    const deletedOrder = await HoldOrder.findByIdAndDelete(req.params.id);
    if (!deletedOrder) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.json({ message: "Order deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
