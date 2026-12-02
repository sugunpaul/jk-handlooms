import { randomUUID } from "node:crypto";
import { Schema, model } from "mongoose";

const orderItemSchema = new Schema(
  {
    productSlug: { type: String, required: true },
    productName: { type: String, required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    imageUrl: { type: String, default: null },
  },
  { _id: false },
);

const orderSchema = new Schema(
  {
    // UUID ids keep order references short and non-sequential (the storefront shows the first 8 characters).
    _id: { type: String, default: () => randomUUID() },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, required: true, default: "placed" },
    subtotal: { type: Number, required: true, min: 0 },
    shipping: { type: Number, required: true, default: 0, min: 0 },
    discount: { type: Number, required: true, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    shippingAddress: { type: Schema.Types.Mixed, required: true },
    paymentMethod: { type: String, required: true },
    items: { type: [orderItemSchema], required: true },
  },
  { timestamps: true },
);

orderSchema.index({ userId: 1, createdAt: -1 });

export const Order = model("Order", orderSchema);
