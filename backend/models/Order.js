import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
      index: true,
    },
    customer: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      address: { type: String, required: true, trim: true },
    },
    items: [
      {
        name: { type: String, required: true, trim: true },
        foodId: { type: mongoose.Schema.Types.ObjectId, ref: "Food" },
        quantity: { type: Number, required: true, min: 1, max: 50 },
        unitPrice: { type: Number, required: true, min: 0 },
      },
    ],
    total: { type: Number, required: true, min: 0 },
    paymentMethod: {
      type: String,
      enum: ["Cash on Delivery"],
      default: "Cash on Delivery",
    },
    status: {
      type: String,
      enum: [
        "Pending",
        "Cooking",
        "Ready",
        "Accepted",
        "At cafe",
        "Picked up",
        "On the way",
        "Delivered",
        "Cancelled",
      ],
      default: "Pending",
      index: true,
    },
    rider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Rider",
      default: null,
      index: true,
    },
    deliveryFee: { type: Number, default: 70, min: 0 },
    riderEarning: { type: Number, default: 70, min: 0 },
    prepTime: { type: Number, default: 25, min: 1, max: 180 },
    deliveredAt: { type: Date, default: null },
    acceptedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export default mongoose.model("Order", orderSchema);
