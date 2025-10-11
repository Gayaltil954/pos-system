//InventoryController.js
const Inventory = require('../../Model/inventory/InventoryModel'); // <-- fixed path
const Supplier = require('../../Model/SupplierModel/SupplierModel');
const { sendEmail } = require('../../Utils/email');
const escapeRegExp = (s = '') => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

//Get all inventory items
const getAllInventoryItems = async (req, res) => {
  try {
    const items = await Inventory.find();
    res.status(200).json(items);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching inventory items' });
  }
};

//Get inventory item by ID
const getInventoryItemById = async (req, res) => {
  try {
    const item = await Inventory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }
    res.status(200).json(item);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching inventory item' });
  }
};

//Post add inventory item
const addInventoryItem = async (req, res) => {
  try {
    const {
      name,
      category,
      quantity,
      price,
      description,
      lowStockThreshold,
      image,
      createdAt
    } = req.body;

    const newItem = new Inventory({
      name,
      category,
      quantity,
      price,
      description,
      lowStockThreshold,
      image,
      createdAt
    });

    await newItem.save();
    res.status(201).json(newItem);
  } catch (error) {
    res.status(500).json({ message: 'Error adding inventory item' });
  }
};

//Put update inventory item
const updateInventoryItem = async (req, res) => {
  try {
    const updatedItem = await Inventory.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedItem) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }
    // Respond first to avoid changing API behavior
    res.status(200).json(updatedItem);

    // Fire-and-forget: auto-trigger low stock notifications if needed
    try {
      const threshold = Number(req.query.threshold || req.body?.threshold || 5);
      if (typeof updatedItem.quantity === 'number' && updatedItem.quantity <= threshold) {
        const suppliers = await Supplier.find({
          status: 'Active',
          'productsSupplied.productName': updatedItem.name,
        });

        if (suppliers && suppliers.length > 0) {
          const subject = `Low stock alert: ${updatedItem.name}`;
          const text = `Hello,\n\nThis is an automated notification from the inventory system.\nProduct: ${updatedItem.name}\nCurrent stock: ${updatedItem.quantity}\nThreshold: ${threshold}\n\nPlease arrange a refill at your earliest convenience.\n\nThank you.`;
          const html = `<p>Hello,</p>
<p>This is an automated notification from the inventory system.</p>
<ul>
  <li><strong>Product:</strong> ${updatedItem.name}</li>
  <li><strong>Current stock:</strong> ${updatedItem.quantity}</li>
  <li><strong>Threshold:</strong> ${threshold}</li>
  </ul>
<p>Please arrange a refill at your earliest convenience.</p>
<p>Thank you.</p>`;

          // Do not await to keep response fast; still handle rejections
          Promise.allSettled(
            suppliers.map((s) =>
              sendEmail({ to: s.email, subject, text, html })
            )
          ).catch((e) => console.error('Low stock email send error:', e));
        }
      }
    } catch (notifyErr) {
      console.error('Low stock auto-notify error:', notifyErr);
    }
  } catch (error) {
    res.status(500).json({ message: 'Error updating inventory item' });
  }
};

//Delete inventory item
const deleteInventoryItem = async (req, res) => {
  try {
    const deletedItem = await Inventory.findByIdAndDelete(req.params.id);
    if (!deletedItem) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }
    res.status(200).json({ message: 'Inventory item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting inventory item' });
  }
};

// Notify suppliers when an item's stock is low
// POST /inventory/:id/notify-low?threshold=NUMBER
const notifyLowStockToSuppliers = async (req, res) => {
  try {
    const { id } = req.params;
    const threshold = Number(req.query.threshold || req.body?.threshold || 5);

    const item = await Inventory.findById(id);
    if (!item) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    if (typeof item.quantity !== 'number') {
      return res.status(400).json({ message: 'Item quantity is invalid' });
    }

    const force = String(req.query.force || '').toLowerCase() === 'true';
    if (!force && item.quantity > threshold) {
      return res.status(200).json({
        message: 'Stock level above threshold, no notifications sent',
        item: { id: item._id, name: item.name, quantity: item.quantity, threshold }
      });
    }

    // Find suppliers who supply this product by name (case-insensitive)
    const productName = String(req.query.productName || item.name || '');
    const matchMode = String(req.query.match || 'contains').toLowerCase();
    const nameRegex = matchMode === 'exact'
      ? new RegExp(`^${escapeRegExp(productName)}$`, 'i')
      : new RegExp(escapeRegExp(productName), 'i');
    const suppliers = await Supplier.find({
      status: 'Active',
      'productsSupplied.productName': nameRegex,
    });
    console.log('[notify-low] item=%s qty=%s threshold=%s force=%s matchMode=%s suppliers=%d', item.name, item.quantity, threshold, force, matchMode, suppliers?.length || 0);

    if (!suppliers || suppliers.length === 0) {
      return res.status(200).json({
        message: 'No active suppliers found for this product',
        item: { id: item._id, name: item.name, quantity: item.quantity, threshold },
        notifications: []
      });
    }

    const subject = `Low stock alert: ${item.name}`;
    const text = `Hello,

This is an automated notification from the inventory system.
Product: ${item.name}
Current stock: ${item.quantity}
Threshold: ${threshold}

Please arrange a refill at your earliest convenience.

Thank you.`;

    const html = `<p>Hello,</p>
<p>This is an automated notification from the inventory system.</p>
<ul>
  <li><strong>Product:</strong> ${item.name}</li>
  <li><strong>Current stock:</strong> ${item.quantity}</li>
  <li><strong>Threshold:</strong> ${threshold}</li>
  </ul>
<p>Please arrange a refill at your earliest convenience.</p>
<p>Thank you.</p>`;

    const results = await Promise.allSettled(
      suppliers.map((s) =>
        sendEmail({
          to: s.email,
          subject,
          text,
          html,
        })
      )
    );

    const summary = results.map((r, idx) => ({
      supplierId: suppliers[idx]._id,
      supplierName: suppliers[idx].supplierName,
      email: suppliers[idx].email,
      status: r.status,
      error: r.status === 'rejected' ? String(r.reason) : undefined,
    }));

    return res.status(200).json({
      message: 'Low stock notifications processed',
      item: { id: item._id, name: item.name, quantity: item.quantity, threshold },
      notifications: summary,
      suppliers: suppliers.map(s => ({ id: s._id, name: s.supplierName, email: s.email })),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Error sending low stock notifications' });
  }
};

module.exports = {
  getAllInventoryItems,
  getInventoryItemById,
  addInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
  notifyLowStockToSuppliers
}