import { Schema, models, model, type InferSchemaType } from "mongoose";

const OrderItemSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    unit: { type: String, required: true },
    price: { type: Number, required: true },
    qty: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const OrderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: { type: [OrderItemSchema], required: true },
    address: {
      fullName: String,
      phone: String,
      line1: String,
      landmark: String,
      city: String,
      pincode: String,
      zone: String,
    },
    amounts: {
      items: { type: Number, required: true },
      delivery: { type: Number, default: 0 },
      codFee: { type: Number, default: 0 },
      total: { type: Number, required: true },
    },
    paymentMethod: {
      type: String,
      enum: ["upi", "card", "netbanking", "wallet", "cod"],
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded", "cod_pending"],
      default: "pending",
    },
    razorpayOrderId: { type: String, default: null },
    razorpayPaymentId: { type: String, default: null },
    status: {
      type: String,
      enum: [
        "Placed",
        "Paid",
        "Confirmed",
        "Assigned",
        "Picked",
        "Out for Delivery",
        "Delivered",
        "Cancelled",
        "Failed",
      ],
      default: "Placed",
      index: true,
    },
    partnerId: { type: Schema.Types.ObjectId, ref: "Partner", default: null },
    notes: { type: String, default: "" },
  },
  { timestamps: true },
);

export type OrderDoc = InferSchemaType<typeof OrderSchema> & { _id: string };

export const Order = models.Order || model("Order", OrderSchema);
