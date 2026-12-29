import express from "express";
import Cart from "../models/Cart.js";
import auth from "../middleware/auth.js"; // ✅ import middleware

const router = express.Router();

// Add or update item in cart
router.post("/", auth, async (req, res) => {
  try {
    const userId = req.user.id; // ✅ from token
    const { productId, name, price, quantity } = req.body;

    const parsedQty = Number(quantity);
    if (!productId || !Number.isInteger(parsedQty)) {
      return res.status(400).json({ success: false, message: "Valid productId and integer quantity are required" });
    }

    let existingItem = await Cart.findOne({ userId, productId: String(productId) });

    if (existingItem) {
      if (parsedQty <= 0) {
        await Cart.deleteOne({ userId, productId: String(productId) });
        return res.status(200).json({ success: true, message: "Item removed from cart" });
      } else {
        existingItem.quantity = parsedQty;
        await existingItem.save();
        return res.status(200).json({ success: true, message: "Cart updated", cartItem: existingItem });
      }
    }

    if (parsedQty > 0) {
      const parsedPrice = Number(price);
      if (!name || !Number.isFinite(parsedPrice) || parsedPrice < 0) {
        return res.status(400).json({ success: false, message: "Valid product name and non-negative price are required" });
      }
      const newCart = new Cart({ userId, productId: String(productId), name, price: parsedPrice, quantity: parsedQty });
      await newCart.save();
      return res.status(201).json({ success: true, message: "Item added to cart", cartItem: newCart });
    }

    return res.status(400).json({ success: false, message: "Invalid quantity" });
  } catch (error) {
    console.error("Error saving cart:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// Get all cart items for a user
router.get("/", auth, async (req, res) => {
  try {
    const userId = req.user.id; // ✅ from token
    const cartItems = await Cart.find({ userId });
    res.json({ success: true, cartItems });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Update quantity in cart
router.put("/:productId", auth, async (req, res) => {
  try {
    const userId = req.user.id; // ✅ from token
    const parsedQty = Number(req.body.quantity);
    const { productId } = req.params;

    if (!Number.isInteger(parsedQty)) {
      return res.status(400).json({ success: false, message: "Quantity must be an integer" });
    }

    let existingItem = await Cart.findOne({ userId, productId });

    if (!existingItem) return res.status(404).json({ success: false, message: "Item not found in cart" });

    if (parsedQty <= 0) {
      await Cart.deleteOne({ userId, productId });
      return res.status(200).json({ success: true, message: "Item removed from cart" });
    }

    existingItem.quantity = parsedQty;
    await existingItem.save();
    return res.status(200).json({ success: true, message: "Quantity updated", cartItem: existingItem });
  } catch (error) {
    console.error("Error updating cart:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

// Remove product from cart
router.delete("/:productId", auth, async (req, res) => {
  try {
    const userId = req.user.id; // ✅ from token
    const { productId } = req.params;

    await Cart.deleteOne({ userId, productId });
    res.status(200).json({ success: true, message: "Item removed from cart" });
  } catch (error) {
    console.error("Error removing item:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

export default router;
