import express from "express";
import jwt from "jsonwebtoken";
import { timingSafeEqual } from "node:crypto";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();
const allowedTransitions = {
  Pending: ["Cooking", "Cancelled"],
  Cooking: ["Ready", "Cancelled"],
};

function sameSecret(candidate, expected) {
  if (typeof candidate !== "string" || typeof expected !== "string") return false;
  const left = Buffer.from(candidate);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

router.post("/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD || !process.env.JWT_SECRET) {
    return res.status(503).json({ message: "Administrator login is not configured on the server." });
  }
  if (
    typeof email !== "string" ||
    email.trim().toLowerCase() !== process.env.ADMIN_EMAIL.trim().toLowerCase() ||
    !sameSecret(password, process.env.ADMIN_PASSWORD)
  ) {
    return res.status(401).json({ message: "Invalid administrator email or password." });
  }
  const token = jwt.sign(
    { adminId: process.env.ADMIN_EMAIL.trim().toLowerCase(), role: "admin" },
    process.env.JWT_SECRET,
    { expiresIn: "12h" },
  );
  return res.json({ token, admin: { email: process.env.ADMIN_EMAIL } });
});

router.use(adminAuth);

router.get("/orders", async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("rider", "name phone vehicle")
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();
    return res.json({ orders });
  } catch (error) {
    console.error("Could not load admin orders:", error);
    return res.status(500).json({ message: "Could not load orders." });
  }
});

router.get("/rider-reviews", async (req, res) => {
  try {
    const orders = await Order.find({ "riderReview.reviewedAt": { $exists: true } })
      .populate("rider", "name phone vehicle")
      .sort({ "riderReview.reviewedAt": -1 })
      .limit(200)
      .lean();
    return res.json({ reviews: orders.map((order) => ({
      id: order._id,
      orderId: order._id,
      customer: order.customer?.name || "Customer",
      rider: order.rider,
      rating: order.riderReview.rating,
      comment: order.riderReview.comment,
      date: order.riderReview.reviewedAt,
    })) });
  } catch (error) {
    console.error("Could not load rider reviews:", error);
    return res.status(500).json({ message: "Could not load rider reviews." });
  }
});

router.patch("/orders/:orderId/status", async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.orderId)) {
    return res.status(400).json({ message: "Invalid order ID." });
  }
  const { status, prepTime } = req.body || {};
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ message: "Order not found." });
    if (!allowedTransitions[order.status]?.includes(status)) {
      return res.status(409).json({ message: `Cannot change an order from ${order.status} to ${status}.` });
    }
    if (prepTime !== undefined) {
      if (!Number.isInteger(prepTime) || prepTime < 1 || prepTime > 180) {
        return res.status(400).json({ message: "Preparation time must be between 1 and 180 minutes." });
      }
      order.prepTime = prepTime;
    }
    order.status = status;
    await order.save();
    return res.json({ order });
  } catch (error) {
    console.error("Could not update order status:", error);
    return res.status(500).json({ message: "Could not update order status." });
  }
});

export default router;
