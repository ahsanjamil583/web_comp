const express = require("express");
const { Order } = require("../models/order");
const { Cart } = require("../models/cart");
const { Product } = require("../models/product");
const auth = require("../middleware/auth");
const admin = require("../middleware/admin");
const router = express.Router();

// Checkout - place order
router.post("/checkout", auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const cart = await Cart.findOne({ userId }).populate("items.productId");
    if (!cart || cart.items.length === 0) return res.status(400).send("Cart is empty");

    // create items with snapshot price
    const items = cart.items.map(i => ({
      productId: i.productId._id,
      quantity: i.quantity,
      priceAtPurchase: i.productId.price
    }));
    const totalAmount = items.reduce((s, it) => s + (it.priceAtPurchase * it.quantity), 0);

    const order = new Order({ userId, items, totalAmount, status: "confirmed" });
    await order.save();

    // reduce stock (basic)
    for (const it of items) {
      await Product.findByIdAndUpdate(it.productId, { $inc: { stock: -it.quantity } });
    }

    // clear cart
    cart.items = [];
    await cart.save();

    res.send(order);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Get user's orders
router.get("/", auth, async (req, res) => {
  const orders = await Order.find({ userId: req.user._id }).populate("items.productId");
  res.send(orders);
});

// Admin: view all orders
router.get("/all", auth, admin, async (req, res) => {
  const orders = await Order.find().populate("items.productId").populate("userId");
  res.send(orders);
});

module.exports = router;
