const express = require("express");
const { Cart } = require("../models/cart");
const auth = require("../middleware/auth");
const { body } = require("express-validator");
const validateRequest = require("../middleware/validateRequest");
const router = express.Router();

// Add/update cart (login required)
router.post("/", auth,
  body("items").isArray({ min: 1 }),
  body("items.*.productId").isMongoId(),
  body("items.*.quantity").isInt({ min: 1 }),
  validateRequest,
  async (req, res) => {
    try {
      const userId = req.user._id;
      let cart = await Cart.findOne({ userId });
      if (!cart) {
        cart = new Cart({ userId, items: req.body.items });
      } else {
        // merge items
        for (const item of req.body.items) {
          const existing = cart.items.find(i => i.productId.toString() === item.productId);
          if (existing) existing.quantity += item.quantity;
          else cart.items.push(item);
        }
      }
      await cart.save();
      res.send(cart);
    } catch (err) {
      res.status(500).send(err.message);
    }
  }
);

// Get user's cart
router.get("/", auth, async (req, res) => {
  const cart = await Cart.findOne({ userId: req.user._id }).populate("items.productId");
  res.send(cart || { items: [] });
});

// Remove item from cart
router.delete("/:productId", auth, async (req, res) => {
  try {
    const { productId } = req.params;
    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) return res.status(404).send("Cart not found");
    cart.items = cart.items.filter(i => i.productId.toString() !== productId);
    await cart.save();
    res.send(cart);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

module.exports = router;
