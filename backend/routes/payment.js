// backend/routes/payment.js
import express from "express";
import mongoose from "mongoose";
import Stripe from "stripe";
import auth from "../middleware/auth.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import Cart from "../models/Cart.js";

const router = express.Router();

const getStripeClient = () => {
  if (!process.env.STRIPE_SECRET_KEY) {
    return null;
  }
  return new Stripe(process.env.STRIPE_SECRET_KEY);
};

// Look up a product either by Mongo _id or legacy string productId
const findAuthoritativeProduct = async (rawId) => {
  if (!rawId) return null;
  const idStr = String(rawId).trim();
  if (!idStr) return null;

  if (mongoose.Types.ObjectId.isValid(idStr)) {
    const byObjectId = await Product.findById(idStr);
    if (byObjectId) return byObjectId;
  }

  return Product.findOne({ productId: idStr });
};

// Build Stripe line_items strictly from authoritative DB products
const buildLineItems = (orderItems, currency) =>
  orderItems.map((item) => ({
    price_data: {
      currency,
      product_data: {
        name: item.name,
        images: item.image && item.image.startsWith("http") ? [item.image] : [],
      },
      unit_amount: Math.round(item.price * 100), // convert major unit to smallest currency unit
    },
    quantity: item.quantity,
  }));

// ✅ Verified Stripe Webhook Handler (must be mounted with express.raw BEFORE express.json)
export const stripeWebhookHandler = async (req, res) => {
  const stripe = getStripeClient();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripe || !webhookSecret) {
    return res.status(503).json({
      success: false,
      message: "Stripe webhook is not configured on the server",
    });
  }

  const signature = req.headers["stripe-signature"];
  if (!signature) {
    return res.status(400).json({ success: false, message: "Missing stripe-signature header" });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, signature, webhookSecret);
  } catch (err) {
    console.error("Stripe webhook signature verification failed:", err.message);
    return res.status(400).json({ success: false, message: "Invalid webhook signature" });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      let order = await Order.findOne({ stripeSessionId: session.id });

      // Fallback to metadata.orderId if session ID wasn't persisted before webhook arrived
      if (!order && session.metadata?.orderId && mongoose.Types.ObjectId.isValid(session.metadata.orderId)) {
        const candidate = await Order.findById(session.metadata.orderId);
        if (
          candidate &&
          (!session.metadata.userId || String(candidate.userId) === String(session.metadata.userId))
        ) {
          order = candidate;
          if (!order.stripeSessionId) {
            order.stripeSessionId = session.id;
          }
        }
      }

      if (order && order.status !== "paid") {
        order.status = "paid";
        order.stripePaymentIntentId =
          typeof session.payment_intent === "string" ? session.payment_intent : null;
        await order.save();

        // Clear the user's cart after verified payment
        await Cart.deleteMany({ userId: order.userId });
      }
    } else if (event.type === "checkout.session.expired") {
      const session = event.data.object;
      await Order.findOneAndUpdate(
        { stripeSessionId: session.id, status: "pending" },
        { status: "cancelled" }
      );
    } else if (event.type === "checkout.session.async_payment_failed") {
      const session = event.data.object;
      await Order.findOneAndUpdate(
        { stripeSessionId: session.id, status: "pending" },
        { status: "failed" }
      );
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    console.error("Stripe webhook processing error:", err.message);
    return res.status(500).json({ success: false, message: "Webhook processing failed" });
  }
};

// ✅ Protected Payment Session Route (authoritative server-side pricing)
router.post("/create-payment-session", auth, async (req, res) => {
  const stripe = getStripeClient();
  if (!stripe) {
    return res.status(503).json({
      success: false,
      message: "Payment gateway is not configured",
    });
  }

  try {
    const userId = req.user.id;
    const { product, products } = req.body;

    let requestedItems = [];
    if (product && typeof product === "object") {
      requestedItems = [{ id: product.productId || product.id, quantity: product.quantity ?? 1 }];
    } else if (Array.isArray(products) && products.length > 0) {
      requestedItems = products.map((p) => ({
        id: p.productId || p.id,
        quantity: p.quantity,
      }));
    } else {
      return res.status(400).json({ success: false, message: "No product(s) provided" });
    }

    // Validate IDs and quantities, then fetch authoritative prices from MongoDB
    const orderItems = [];
    let totalAmount = 0;

    for (const reqItem of requestedItems) {
      const qty = Number(reqItem.quantity);
      if (!reqItem.id || !Number.isInteger(qty) || qty < 1) {
        return res.status(400).json({
          success: false,
          message: "Each item must include a valid product ID and positive integer quantity",
        });
      }

      const dbProduct = await findAuthoritativeProduct(reqItem.id);
      if (!dbProduct) {
        return res.status(404).json({
          success: false,
          message: `Product not found in database for ID: ${reqItem.id}`,
        });
      }

      if (dbProduct.stock < qty) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${dbProduct.name}`,
        });
      }

      orderItems.push({
        product: dbProduct._id,
        productId: dbProduct.productId || String(dbProduct._id),
        name: dbProduct.name,
        price: dbProduct.price,
        quantity: qty,
        image: dbProduct.image,
      });

      totalAmount += dbProduct.price * qty;
    }

    const currency = "inr";
    const line_items = buildLineItems(orderItems, currency);

    // Create pending order first (never marked paid on frontend redirect)
    const order = await Order.create({
      userId,
      items: orderItems,
      currency,
      totalAmount: Math.round(totalAmount * 100) / 100,
      status: "pending",
    });

    const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items,
      mode: "payment",
      metadata: {
        orderId: String(order._id),
        userId: String(userId),
      },
      success_url: `${clientUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${clientUrl}/cancel`,
    });

    order.stripeSessionId = session.id;
    await order.save();

    return res.status(200).json({
      success: true,
      url: session.url,
      orderId: order._id,
    });
  } catch (error) {
    console.error("Stripe Payment Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to create payment session",
    });
  }
});

export default router;
