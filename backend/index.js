import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";

import authRoutes from "./routes/auth.js";
import cartRoutes from "./routes/cart.js";
import paymentRoutes, { stripeWebhookHandler } from "./routes/payment.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "Config", "config.env") });

const app = express();

app.use(helmet());

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.path === "/payment/webhook",
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many auth attempts, please try again later." },
});

// Allowed frontend origins
app.use(cors({
  origin: function (origin, callback) {
    // allow requests with no origin like Postman
    if (!origin) return callback(null, true);

    const allowedOrigins = [
      "http://localhost:5173", // local dev
      "https://e-commerce-1-lmzl.onrender.com" // deployed frontend
    ];

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS error: Origin ${origin} not allowed.`));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// Preflight handler
app.options("*", cors());

// Stripe webhook MUST receive raw body before express.json() for signature verification
app.post(
  "/api/payment/webhook",
  express.raw({ type: "application/json" }),
  stripeWebhookHandler
);

app.use(express.json());
app.use(cookieParser());

// Health check route (before general rate limiter if needed, or lightweight under /api)
app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.use("/api", apiLimiter);

// API Routes
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/payment", paymentRoutes);

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URL)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Connection Error:", err));

// ---------- React Build Handling ----------
// Serve frontend static files
const frontendPath = path.join(__dirname, "dist"); // or 'build' if using CRA
app.use(express.static(frontendPath));

// Test API route
app.get("/api", (req, res) => {
  res.send("API is working!");
});
// Catch-all: for React Router (Refresh Fix)
app.get("*", (req, res) => {
  res.setHeader("Content-Encoding", "identity"); // disable auto gzip
  res.sendFile(path.join(frontendPath, "index.html"));
});
// -------------------------------------------

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

