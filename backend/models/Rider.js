import mongoose from "mongoose";

const riderSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true, select: false },
    vehicle: { type: String, default: "", trim: true, maxlength: 100 },
    isAvailable: { type: Boolean, default: false },
    notificationsEnabled: { type: Boolean, default: true },
    gpsEnabled: { type: Boolean, default: true },
    rating: { type: Number, default: 5, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    completedDeliveries: { type: Number, default: 0, min: 0 },
    earnings: { type: Number, default: 0, min: 0 },
    currentOrder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      default: null,
    },
    lastLocation: {
      latitude: { type: Number },
      longitude: { type: Number },
      updatedAt: { type: Date },
    },
  },
  { timestamps: true },
);

export default mongoose.model("Rider", riderSchema);
