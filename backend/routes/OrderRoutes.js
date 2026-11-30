import express from "express";
import mongoose from "mongoose";
import Customer from "../models/Customer.js";
import Food from "../models/Food.js";
import Order from "../models/Order.js";
import customerAuth from "../middleware/customerAuth.js";

const router = express.Router();

router.post("/", customerAuth, async (req, res) => {
  const { name, address, phone, items, paymentMethod = "Cash on Delivery" } = req.body || {};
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
    !Array.isArray(items) ||
    !items.length ||
    items.length > 50 ||
    paymentMethod !== "Cash on Delivery"
  ) {
    return res.status(400).json({ message: "A delivery address, phone, valid items, and payment method are required." });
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
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return res.json({ orders });
  } catch (error) {
    console.error("Could not load customer orders:", error);
    return res.status(500).json({ message: "Could not load your orders." });
  }
});

export default router;
