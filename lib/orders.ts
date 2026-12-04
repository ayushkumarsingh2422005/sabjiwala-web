import { Types } from "mongoose";
import { connectDb } from "@/lib/db";
import { sendOrderConfirmMail } from "@/lib/brevo";
import { formatInr } from "@/lib/money";
import { clearCart, getCartView, type CartView } from "@/lib/cart";
import { sendTelegramAlert } from "@/lib/telegram";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { User } from "@/models/User";

export type PaymentMethod = "upi" | "card" | "netbanking" | "wallet" | "cod";

export type OrderAddress = {
  fullName: string;
  phone: string;
  line1: string;
  landmark?: string;
  city: string;
  pincode: string;
  zone?: string;
};

const ONLINE_METHODS: PaymentMethod[] = [
  "upi",
  "card",
  "netbanking",
  "wallet",
];

/**
 * Unpaid online checkouts create a draft `Placed` order before Razorpay.
 * Drop extras so retries don't spam admin with garbage orders.
 */
export async function pruneUnpaidOnlineDrafts(userId: string) {
  await connectDb();
  const uid = new Types.ObjectId(userId);
  const cutoff = new Date(Date.now() - 30 * 60 * 1000);

  await Order.deleteMany({
    $or: [
      {
        userId: uid,
        status: "Placed",
        paymentStatus: "pending",
        paymentMethod: { $in: ONLINE_METHODS },
      },
      {
        status: "Placed",
        paymentStatus: "pending",
        paymentMethod: { $in: ONLINE_METHODS },
        createdAt: { $lt: cutoff },
      },
    ],
  });
}

export function makeOrderNumber() {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const r = Math.floor(Math.random() * 9000 + 1000);
  return `NAK-${y}${m}${d}-${r}`;
}

/** 4-digit delivery confirmation code — no SMS cost; shown in-app */
export function makeDeliveryOtp() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

/** Persist OTP once — never rotate an existing code on refresh */
export async function ensureDeliveryOtp(order: {
  _id: unknown;
  deliveryOtp?: string | null;
}) {
  const existing = (order.deliveryOtp || "").trim();
  if (existing) return existing;

  const otp = makeDeliveryOtp();
  await connectDb();
  const updated = await Order.findOneAndUpdate(
    {
      _id: order._id,
      $or: [
        { deliveryOtp: { $exists: false } },
        { deliveryOtp: null },
        { deliveryOtp: "" },
      ],
    },
    { $set: { deliveryOtp: otp } },
    { new: true },
  );

  if (updated?.deliveryOtp) return String(updated.deliveryOtp);

  const fresh = await Order.findById(order._id).select("deliveryOtp");
  return (fresh?.deliveryOtp || otp).toString();
}

export function computeAmounts(
  cart: CartView,
  paymentMethod: PaymentMethod,
) {
  const delivery = cart.deliveryFee;
  const codFee = paymentMethod === "cod" ? cart.codFee : 0;
  const items = cart.subtotal;
  return {
    items,
    delivery,
    codFee,
    total: items + delivery + codFee,
  };
}

export async function decrementStock(
  lines: { productId: string; qty: number }[],
) {
  await connectDb();
  const applied: { productId: string; qty: number }[] = [];

  try {
    for (const line of lines) {
      const updated = await Product.findOneAndUpdate(
        {
          _id: line.productId,
          active: true,
          stock: { $gte: line.qty },
        },
        { $inc: { stock: -line.qty } },
        { new: true },
      );
      if (!updated) {
        throw new Error("Insufficient stock for one or more items");
      }
      applied.push(line);
    }
  } catch (err) {
    for (const line of applied.reverse()) {
      await Product.updateOne(
        { _id: line.productId },
        { $inc: { stock: line.qty } },
      );
    }
    throw err;
  }
}

export async function notifyOrderPlaced(opts: {
  orderNumber: string;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: string;
  customerName: string;
  customerEmail: string;
  deliveryOtp?: string;
}) {
  const totalLabel = formatInr(opts.total);
  const payLabel =
    opts.paymentMethod === "cod"
      ? "COD"
      : `Online (${opts.paymentMethod}) · ${opts.paymentStatus}`;

  try {
    await sendOrderConfirmMail({
      toEmail: opts.customerEmail,
      toName: opts.customerName,
      orderId: opts.orderNumber,
      totalLabel,
      deliveryOtp: opts.deliveryOtp,
    });
  } catch (err) {
    console.error("Order confirm mail failed", err);
  }

  try {
    await sendTelegramAlert(
      [
        `🛒 New order ${opts.orderNumber}`,
        `Customer: ${opts.customerName}`,
        `Total: ${totalLabel}`,
        `Payment: ${payLabel}`,
      ].join("\n"),
    );
  } catch (err) {
    console.error("Telegram order alert failed", err);
  }
}

export async function finalizePaidOrder(orderId: string, paymentId: string) {
  await connectDb();
  const order = await Order.findById(orderId);
  if (!order) throw new Error("Order not found");

  if (order.paymentStatus === "paid") {
    return order;
  }

  if (order.paymentMethod === "cod") {
    throw new Error("COD order cannot be marked paid via Razorpay");
  }

  const stockLines = (
    order.items as { productId: unknown; qty: number }[]
  ).map((i) => ({
    productId: String(i.productId),
    qty: i.qty,
  }));
  await decrementStock(stockLines);

  order.paymentStatus = "paid";
  order.status = "Confirmed";
  order.razorpayPaymentId = paymentId;
  const history = (
    Array.isArray(order.statusHistory) ? [...order.statusHistory] : []
  ) as { status: string; at: Date; note?: string }[];
  const last = history[history.length - 1];
  if (last?.status !== "Confirmed") {
    history.push({
      status: "Confirmed",
      at: new Date(),
      note: "Payment received",
    });
  }
  order.set("statusHistory", history);
  await order.save();

  await clearCart(String(order.userId));

  const user = await User.findById(order.userId);
  if (user) {
    await notifyOrderPlaced({
      orderNumber: order.orderNumber,
      total: order.amounts?.total ?? 0,
      paymentMethod: order.paymentMethod as PaymentMethod,
      paymentStatus: "paid",
      customerName: user.name || user.email,
      customerEmail: user.email,
      deliveryOtp: order.deliveryOtp || undefined,
    });
  }

  return order;
}

export function serializeOrder(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  order: any,
  opts?: { includeDeliveryOtp?: boolean },
) {
  const items = (order.items || []) as {
    productId: unknown;
    name: string;
    unit: string;
    price: number;
    qty: number;
  }[];
  return {
    id: String(order._id),
    orderNumber: order.orderNumber,
    items: items.map((i) => ({
      productId: String(i.productId),
      name: i.name,
      unit: i.unit,
      price: i.price,
      qty: i.qty,
    })),
    address: order.address || {
      fullName: "",
      phone: "",
      line1: "",
      city: "",
      pincode: "",
    },
    amounts: order.amounts || { items: 0, delivery: 0, codFee: 0, total: 0 },
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    status: order.status,
    deliveryOtp: opts?.includeDeliveryOtp ? order.deliveryOtp || "" : undefined,
    placedAt: order.createdAt
      ? new Date(order.createdAt).toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        })
      : "",
    createdAt: order.createdAt
      ? new Date(order.createdAt).toISOString()
      : null,
  };
}

export function assertValidAddress(address: OrderAddress) {
  if (!address.fullName.trim()) throw new Error("Full name is required");
  if (!/^\d{10}$/.test(address.phone.replace(/\s/g, ""))) {
    throw new Error("Enter a valid 10-digit phone");
  }
  if (!address.line1.trim()) throw new Error("Address is required");
  if (!address.city.trim()) throw new Error("City is required");
  if (!/^\d{6}$/.test(address.pincode.trim())) {
    throw new Error("Enter a valid 6-digit pincode");
  }
}

export async function buildOrderFromCart(opts: {
  userId: string;
  paymentMethod: PaymentMethod;
  address: OrderAddress;
}) {
  const cart = await getCartView(opts.userId);
  if (!cart.items.length) throw new Error("Your cart is empty");
  if (!cart.meetsMinOrder) {
    throw new Error(`Minimum order is ${formatInr(cart.minOrder)}`);
  }
  assertValidAddress(opts.address);

  const amounts = computeAmounts(cart, opts.paymentMethod);
  const orderNumber = makeOrderNumber();

  return {
    cart,
    amounts,
    orderNumber,
    items: cart.items.map((i) => ({
      productId: new Types.ObjectId(i.productId),
      name: i.product.name,
      unit: i.product.unit,
      price: i.product.price,
      qty: i.qty,
    })),
  };
}
