import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { timingSafeEqual } from "node:crypto";
import Rider from "../models/Rider.js";
import Order from "../models/Order.js";
import riderAuth from "../middleware/riderAuth.js";

const router = express.Router();
const publicRider = (rider) => ({
  id: rider._id,
  name: rider.name,
  phone: rider.phone,
  vehicle: rider.vehicle,
  isAvailable: rider.isAvailable,
  notificationsEnabled: rider.notificationsEnabled,
  gpsEnabled: rider.gpsEnabled,
  rating: rider.rating,
  completedDeliveries: rider.completedDeliveries,
  earnings: rider.earnings,
});

function requireJwtSecret(res) {
  if (process.env.JWT_SECRET) return false;
  res.status(500).json({ message: "Authentication is not configured on the server." });
  return true;
}

function validRegistrationCode(candidate, expected) {
  if (typeof candidate !== "string" || typeof expected !== "string") return false;
  const candidateBuffer = Buffer.from(candidate);
  const expectedBuffer = Buffer.from(expected);
  return candidateBuffer.length === expectedBuffer.length &&
    timingSafeEqual(candidateBuffer, expectedBuffer);
}

router.post("/register", async (req, res) => {
  try {
    const { name, phone, password, vehicle = "", registrationCode } = req.body || {};
    if (!process.env.RIDER_REGISTRATION_CODE) {
      return res.status(503).json({ message: "Rider registration is not configured. Contact the cafe administrator." });
    }
    if (
      typeof registrationCode !== "string" ||
      !validRegistrationCode(registrationCode, process.env.RIDER_REGISTRATION_CODE)
    ) {
      return res.status(403).json({ message: "The rider registration code is invalid." });
    }
    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof phone !== "string" ||
      !phone.trim() ||
      typeof password !== "string" ||
      password.length < 8
    ) {
      return res.status(400).json({
        message: "Name, phone, and a password of at least 8 characters are required.",
      });
    }
    if (requireJwtSecret(res)) return;

    const normalizedPhone = phone.trim();
    const existing = await Rider.findOne({ phone: normalizedPhone }).lean();
    if (existing) {
      return res.status(409).json({ message: "A rider account already uses this phone number." });
    }

    const rider = await Rider.create({
      name: name.trim(),
      phone: normalizedPhone,
      password: await bcrypt.hash(password, 12),
      vehicle: typeof vehicle === "string" ? vehicle.trim() : "",
    });
    const token = jwt.sign(
      { riderId: rider._id.toString(), role: "rider" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );
    return res.status(201).json({ token, rider: publicRider(rider) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "A rider account already uses this phone number." });
    }
    console.error("Rider registration failed:", error);
    return res.status(500).json({ message: "Could not create the rider account." });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { phone, password } = req.body || {};
    if (typeof phone !== "string" || !phone.trim() || typeof password !== "string" || !password) {
      return res.status(400).json({ message: "Phone number and password are required." });
    }
    if (requireJwtSecret(res)) return;

    const rider = await Rider.findOne({ phone: phone.trim() }).select("+password");
    if (!rider || !(await bcrypt.compare(password, rider.password))) {
      return res.status(401).json({ message: "Invalid phone number or password." });
    }

    const token = jwt.sign(
      { riderId: rider._id.toString(), role: "rider" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );
    return res.json({ token, rider: publicRider(rider) });
  } catch (error) {
    console.error("Rider login failed:", error);
    return res.status(500).json({ message: "Could not sign in. Please try again." });
  }
});

router.use(riderAuth);

router.get("/me", async (req, res) => {
  try {
    const rider = await Rider.findById(req.riderId);
    if (!rider) return res.status(404).json({ message: "Rider account not found." });
    return res.json({ rider: publicRider(rider) });
  } catch (error) {
    console.error("Could not load rider profile:", error);
    return res.status(500).json({ message: "Could not load rider profile." });
  }
});

router.patch("/me", async (req, res) => {
  const body = req.body || {};
  const allowedFields = ["name", "phone", "vehicle", "notificationsEnabled", "gpsEnabled"];
  const updates = {};
  for (const field of allowedFields) {
    if (Object.hasOwn(body, field)) updates[field] = body[field];
  }
  if (
    (updates.name !== undefined && (typeof updates.name !== "string" || !updates.name.trim())) ||
    (updates.phone !== undefined && (typeof updates.phone !== "string" || !updates.phone.trim())) ||
    (updates.vehicle !== undefined && typeof updates.vehicle !== "string") ||
    ["notificationsEnabled", "gpsEnabled"].some(
      (field) => updates[field] !== undefined && typeof updates[field] !== "boolean",
    )
  ) {
    return res.status(400).json({ message: "One or more profile fields are invalid." });
  }
  if (updates.name) updates.name = updates.name.trim();
  if (updates.phone) updates.phone = updates.phone.trim();
  if (updates.vehicle !== undefined) updates.vehicle = updates.vehicle.trim();
  try {
    const rider = await Rider.findByIdAndUpdate(req.riderId, updates, {
      new: true,
      runValidators: true,
    });
    if (!rider) return res.status(404).json({ message: "Rider account not found." });
    return res.json({ rider: publicRider(rider) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "Phone number is already in use." });
    console.error("Could not update rider profile:", error);
    return res.status(500).json({ message: "Could not update rider profile." });
  }
});

router.patch("/me/availability", async (req, res) => {
  const { isAvailable } = req.body || {};
  if (typeof isAvailable !== "boolean") {
    return res.status(400).json({ message: "isAvailable must be a boolean." });
  }
  try {
    const rider = await Rider.findById(req.riderId);
    if (!rider) return res.status(404).json({ message: "Rider account not found." });
    if (!isAvailable && rider.currentOrder) {
      return res.status(409).json({ message: "Complete your active delivery before going offline." });
    }
    rider.isAvailable = isAvailable;
    await rider.save();
    return res.json({ rider: publicRider(rider) });
  } catch (error) {
    console.error("Could not update rider availability:", error);
    return res.status(500).json({ message: "Could not update rider availability." });
  }
});

router.post("/location", async (req, res) => {
  const { latitude, longitude } = req.body || {};
  if (
    typeof latitude !== "number" ||
    typeof longitude !== "number" ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return res.status(400).json({ message: "Valid latitude and longitude are required." });
  }
  try {
    const rider = await Rider.findByIdAndUpdate(
      req.riderId,
      { lastLocation: { latitude, longitude, updatedAt: new Date() } },
      { new: true },
    );
    if (!rider) return res.status(404).json({ message: "Rider account not found." });
    return res.json({ updatedAt: rider.lastLocation.updatedAt });
  } catch (error) {
    console.error("Could not update rider location:", error);
    return res.status(500).json({ message: "Could not update rider location." });
  }
});

router.get("/orders/available", async (req, res) => {
  try {
    const orders = await Order.find({ status: "Ready", rider: null })
      .sort({ createdAt: 1 })
      .limit(50)
      .lean();
    return res.json({ orders });
  } catch (error) {
    console.error("Could not load available deliveries:", error);
    return res.status(500).json({ message: "Could not load available deliveries." });
  }
});

router.get("/orders/active", async (req, res) => {
  try {
    const order = await Order.findOne({
      rider: req.riderId,
      status: { $in: ["Accepted", "At cafe", "Picked up", "On the way"] },
    }).sort({ acceptedAt: -1 });
    return res.json({ order });
  } catch (error) {
    console.error("Could not load active delivery:", error);
    return res.status(500).json({ message: "Could not load active delivery." });
  }
});

router.post("/orders/:orderId/accept", async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.orderId)) {
    return res.status(400).json({ message: "Invalid order ID." });
  }
  try {
    const rider = await Rider.findOneAndUpdate(
      { _id: req.riderId, isAvailable: true, currentOrder: null },
      { $set: { currentOrder: req.params.orderId } },
      { new: true },
    );
    if (!rider) {
      const currentRider = await Rider.findById(req.riderId).select("isAvailable currentOrder");
      if (!currentRider) return res.status(404).json({ message: "Rider account not found." });
      if (!currentRider.isAvailable) return res.status(409).json({ message: "Go online before accepting an order." });
      return res.status(409).json({ message: "You already have an active delivery." });
    }

    try {
      const order = await Order.findOneAndUpdate(
        { _id: req.params.orderId, status: "Ready", rider: null },
        { $set: { rider: rider._id, status: "Accepted", acceptedAt: new Date() } },
        { new: true },
      );
      if (!order) {
        await Rider.findOneAndUpdate(
          { _id: rider._id, currentOrder: req.params.orderId },
          { $set: { currentOrder: null } },
        );
        return res.status(409).json({ message: "This delivery is no longer available." });
      }
      return res.json({ order });
    } catch (error) {
      await Rider.findOneAndUpdate(
        { _id: rider._id, currentOrder: req.params.orderId },
        { $set: { currentOrder: null } },
      );
      throw error;
    }
  } catch (error) {
    console.error("Could not accept delivery:", error);
    return res.status(500).json({ message: "Could not accept this delivery." });
  }
});

router.patch("/orders/:orderId/status", async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.orderId)) {
    return res.status(400).json({ message: "Invalid order ID." });
  }
  const nextStatus = {
    Accepted: "At cafe",
    "At cafe": "Picked up",
    "Picked up": "On the way",
  };
  const { status: requestedStatus } = req.body || {};
  if (!Object.values(nextStatus).includes(requestedStatus)) {
    return res.status(400).json({ message: "Invalid delivery status." });
  }
  try {
    const order = await Order.findOne({
      _id: req.params.orderId,
      rider: req.riderId,
    });
    if (!order) return res.status(404).json({ message: "Assigned delivery not found." });
    if (nextStatus[order.status] !== requestedStatus) {
      return res.status(409).json({ message: `Delivery must be in "${nextStatus[order.status] || "a terminal"}" state before this update.` });
    }
    order.status = requestedStatus;
    await order.save();
    return res.json({ order });
  } catch (error) {
    console.error("Could not update delivery status:", error);
    return res.status(500).json({ message: "Could not update delivery status." });
  }
});

router.post("/orders/:orderId/complete", async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.orderId)) {
    return res.status(400).json({ message: "Invalid order ID." });
  }
  try {
    const order = await Order.findOneAndUpdate({
      _id: req.params.orderId,
      rider: req.riderId,
      status: "On the way",
    }, {
      $set: { status: "Delivered", deliveredAt: new Date() },
    }, {
      new: true,
    });
    if (!order) return res.status(409).json({ message: "Only an active on-the-way delivery can be completed." });

    await Rider.findByIdAndUpdate(req.riderId, {
      $inc: { completedDeliveries: 1, earnings: order.riderEarning },
      $set: { currentOrder: null },
    });
    return res.json({ order });
  } catch (error) {
    console.error("Could not complete delivery:", error);
    return res.status(500).json({ message: "Could not complete delivery." });
  }
});

router.get("/earnings", async (req, res) => {
  const period = req.query.period || "today";
  const periodStart = new Date();
  if (period === "today") periodStart.setHours(0, 0, 0, 0);
  else if (period === "week") {
    periodStart.setDate(periodStart.getDate() - 6);
    periodStart.setHours(0, 0, 0, 0);
  } else if (period === "month") {
    periodStart.setDate(periodStart.getDate() - 29);
    periodStart.setHours(0, 0, 0, 0);
  } else {
    return res.status(400).json({ message: "period must be today, week, or month." });
  }

  try {
    const orders = await Order.find({
      rider: req.riderId,
      status: "Delivered",
      deliveredAt: { $gte: periodStart },
    }).sort({ deliveredAt: -1 }).lean();
    return res.json({
      period,
      total: orders.reduce((sum, order) => sum + order.riderEarning, 0),
      deliveries: orders.length,
      transactions: orders.map((order) => ({
        orderId: order._id,
        deliveredAt: order.deliveredAt,
        amount: order.riderEarning,
        status: order.status,
      })),
    });
  } catch (error) {
    console.error("Could not load rider earnings:", error);
    return res.status(500).json({ message: "Could not load earnings." });
  }
});

export default router;
