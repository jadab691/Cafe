import express from "express";
import mongoose from "mongoose";
import Customer from "../models/Customer.js";
import Food from "../models/Food.js";
import Order from "../models/Order.js";
import Rider from "../models/Rider.js";
import customerAuth from "../middleware/customerAuth.js";

const router = express.Router();

router.post("/", customerAuth, async (req, res) => {
  const { name, address, phone, location, items, paymentMethod = "Cash on Delivery" } = req.body || {};
  const locationValid =
    location &&
    typeof location.latitude === "number" &&
    typeof location.longitude === "number" &&
    location.latitude >= -90 &&
    location.latitude <= 90 &&
    location.longitude >= -180 &&
    location.longitude <= 180 &&
    (location.accuracy === undefined ||
      (typeof location.accuracy === "number" && location.accuracy >= 0));
  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.trim().length > 100 ||
    typeof address !== "string" ||
    !address.trim() ||
    address.trim().length > 500 ||
    typeof phone !== "string" ||
    !phone.trim() ||
    phone.trim().length > 20 ||
    !locationValid ||
    !Array.isArray(items) ||
    !items.length ||
    items.length > 50 ||
    paymentMethod !== "Cash on Delivery"
  ) {
    return res.status(400).json({ message: "A delivery address, phone, map location, valid items, and payment method are required." });
  }

  const normalizedItems = [];
  for (const item of items) {
    const hasFoodId = item && mongoose.isObjectIdOrHexString(item.foodId);
    const itemName = typeof item?.name === "string" ? item.name.trim() : "";
    if (
      !item ||
      (!hasFoodId && (!itemName || itemName.length > 100)) ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 50
    ) {
      return res.status(400).json({ message: "Each item needs a valid menu item and quantity from 1 to 50." });
    }
    normalizedItems.push({
      foodId: hasFoodId ? item.foodId.toString() : null,
      name: itemName,
      quantity: item.quantity,
    });
  }

  try {
    const customer = await Customer.findById(req.customerId).select("name");
    if (!customer) return res.status(404).json({ message: "Customer account not found." });

    const foodIds = normalizedItems.flatMap((item) => item.foodId ? [item.foodId] : []);
    const fallbackNames = normalizedItems.flatMap((item) => !item.foodId ? [item.name] : []);
    const foods = await Food.find({
      available: { $ne: false },
      $or: [
        ...(foodIds.length ? [{ _id: { $in: foodIds } }] : []),
        ...(fallbackNames.length ? [{ name: { $in: fallbackNames } }] : []),
      ],
    }).select("name price");
    const foodsById = new Map(foods.map((food) => [food._id.toString(), food]));
    const foodsByName = new Map();
    for (const food of foods) {
      const key = food.name.toLowerCase();
      foodsByName.set(key, [...(foodsByName.get(key) || []), food]);
    }

    const orderItems = [];
    for (const { foodId, name, quantity } of normalizedItems) {
      const matches = foodId
        ? [foodsById.get(foodId)].filter(Boolean)
        : foodsByName.get(name.toLowerCase()) || [];
      if (matches.length !== 1) {
        return res.status(400).json({ message: "One or more selected menu items are unavailable or ambiguous. Refresh the menu and try again." });
      }
      const [food] = matches;
      orderItems.push({
        foodId: food._id,
        name: food.name,
        quantity,
        unitPrice: food.price,
      });
    }
    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0,
    );
    const deliveryFee = 70;
    const order = await Order.create({
      customerId: customer._id,
      customer: {
        name: name.trim() || customer.name,
        phone: phone.trim(),
        address: address.trim(),
        location: {
          latitude: location.latitude,
          longitude: location.longitude,
          ...(typeof location.accuracy === "number" ? { accuracy: location.accuracy } : {}),
        },
      },
      items: orderItems,
      total: subtotal + deliveryFee,
      paymentMethod,
      deliveryFee,
      riderEarning: deliveryFee,
      status: "Pending",
    });
    return res.status(201).json({ order });
  } catch (error) {
    console.error("Could not place customer order:", error);
    return res.status(500).json({ message: "Could not place your order. Please try again." });
  }
});

router.get("/mine", customerAuth, async (req, res) => {
  try {
    const orders = await Order.find({ customerId: req.customerId })
      .populate("rider", "name phone")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return res.json({ orders });
  } catch (error) {
    console.error("Could not load customer orders:", error);
    return res.status(500).json({ message: "Could not load your orders." });
  }
});

router.post("/:orderId/rider-review", customerAuth, async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.orderId)) {
    return res.status(400).json({ message: "Invalid order ID." });
  }

  const { rating, comment = "" } = req.body || {};
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: "Rating must be a whole number from 1 to 5." });
  }
  if (typeof comment !== "string" || comment.trim().length > 500) {
    return res.status(400).json({ message: "Review comment must be 500 characters or fewer." });
  }

  try {
    const order = await Order.findOne({
      _id: req.params.orderId,
      customerId: req.customerId,
    });
    if (!order) return res.status(404).json({ message: "Order not found." });
    if (order.status !== "Delivered") {
      return res.status(409).json({ message: "You can review the rider after the order is delivered." });
    }
    if (!order.rider) {
      return res.status(409).json({ message: "No rider is assigned to this order." });
    }
    if (order.riderReview?.reviewedAt) {
      return res.status(409).json({ message: "This rider has already been reviewed for this order." });
    }

    order.riderReview = {
      rating,
      comment: comment.trim(),
      reviewedAt: new Date(),
    };
    await order.save();

    const rider = await Rider.findById(order.rider);
    if (rider) {
      const reviewCount = rider.reviewCount || 0;
      rider.rating = ((rider.rating * reviewCount) + rating) / (reviewCount + 1);
      rider.reviewCount = reviewCount + 1;
      await rider.save();
    }

    await order.populate("rider", "name phone");
    return res.status(201).json({ order });
  } catch (error) {
    console.error("Could not submit rider review:", error);
    return res.status(500).json({ message: "Could not submit your rider review." });
  }
});

export default router;
