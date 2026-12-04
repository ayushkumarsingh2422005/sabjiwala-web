import { Types } from "mongoose";
import { sendOrderStatusMail } from "@/lib/brevo";
import { connectDb } from "@/lib/db";
import { formatInr } from "@/lib/money";
import { refundRazorpayPayment } from "@/lib/razorpay";
import { sendTelegramAlert } from "@/lib/telegram";
import { Order } from "@/models/Order";
import { Partner } from "@/models/Partner";
import { Product } from "@/models/Product";
import { User } from "@/models/User";
import {
  serializeOrder,
  type OrderAddress,
  type PaymentMethod,
} from "@/lib/orders";

async function notifyCustomerStatus(opts: {
  userId: unknown;
  orderNumber: string;
  status: string;
  deliveryOtp?: string | null;
  extraNote?: string;
}) {
  try {
    const user = await User.findById(opts.userId);
    if (!user?.email) return;
    await sendOrderStatusMail({
      toEmail: user.email,
      toName: user.name || undefined,
      orderId: opts.orderNumber,
      status: opts.status,
      deliveryOtp: opts.deliveryOtp || undefined,
      extraNote: opts.extraNote,
    });
  } catch (err) {
    console.error("Customer status mail failed", err);
  }
}

export type OrderStatus =
  | "Placed"
  | "Paid"
  | "Confirmed"
  | "Assigned"
  | "Picked"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled"
  | "Failed";

const PARTNER_FLOW: OrderStatus[] = [
  "Assigned",
  "Picked",
  "Out for Delivery",
  "Delivered",
];

/** Customer-facing journey (Paid folded into Confirmed). */
const CUSTOMER_JOURNEY: OrderStatus[] = [
  "Placed",
  "Confirmed",
  "Assigned",
  "Picked",
  "Out for Delivery",
  "Delivered",
];

const CANCELABLE: OrderStatus[] = [
  "Placed",
  "Paid",
  "Confirmed",
  "Assigned",
];

export function canCancelStatus(status: string) {
  return CANCELABLE.includes(status as OrderStatus);
}

export function nextPartnerStatuses(current: string): OrderStatus[] {
  if (current === "Assigned") return ["Picked", "Failed"];
  if (current === "Picked") return ["Out for Delivery", "Failed"];
  if (current === "Out for Delivery") return ["Delivered", "Failed"];
  return [];
}

function formatTimelineAt(date: Date | string | null | undefined) {
  if (!date) return "";
  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

/** Append a status event; no-op if same as last entry. */
export function pushStatusEvent(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  order: any,
  status: string,
  note?: string,
) {
  if (!Array.isArray(order.statusHistory)) {
    order.statusHistory = [];
  }
  const last = order.statusHistory[order.statusHistory.length - 1];
  if (last?.status === status) return;
  order.statusHistory.push({
    status,
    at: new Date(),
    note: note?.trim() || "",
  });
}

function normalizeHistoryStatus(status: string): OrderStatus {
  if (status === "Paid") return "Confirmed";
  return status as OrderStatus;
}

export function buildOrderTimeline(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  order: any,
) {
  const rawHistory: { status: string; at: Date | string; note?: string }[] =
    Array.isArray(order.statusHistory) && order.statusHistory.length > 0
      ? order.statusHistory
      : [
          {
            status: order.status || "Placed",
            at: order.createdAt || new Date(),
            note: "",
          },
        ];

  const byStatus = new Map<string, { at: string; note: string }>();
  for (const event of rawHistory) {
    const key = normalizeHistoryStatus(event.status);
    if (!byStatus.has(key)) {
      byStatus.set(key, {
        at: formatTimelineAt(event.at),
        note: event.note || "",
      });
    }
  }

  const current = normalizeHistoryStatus(order.status || "Placed");
  const isTerminalFail =
    current === "Cancelled" || current === "Failed";

  let currentIdx = CUSTOMER_JOURNEY.indexOf(
    isTerminalFail ? "Delivered" : current,
  );
  if (current === "Confirmed" || current === "Placed") {
    currentIdx = CUSTOMER_JOURNEY.indexOf(current);
  }
  if (!isTerminalFail && currentIdx < 0) {
    // Assigned-or-later already covered; fallback to last reached
    currentIdx = Math.max(
      ...CUSTOMER_JOURNEY.map((s, i) => (byStatus.has(s) ? i : -1)),
      0,
    );
  }

  const steps = CUSTOMER_JOURNEY.map((status, index) => {
    const hit = byStatus.get(status);
    let state: "done" | "current" | "upcoming" | "skipped" = "upcoming";
    if (isTerminalFail) {
      if (hit) state = "done";
      else state = "skipped";
    } else if (status === current) {
      state = "current";
    } else if (hit || index < currentIdx) {
      state = "done";
    }
    return {
      status,
      state,
      at: hit?.at || "",
      note: hit?.note || "",
    };
  });

  if (isTerminalFail) {
    const hit = byStatus.get(current);
    steps.push({
      status: current,
      state: "current",
      at: hit?.at || formatTimelineAt(order.updatedAt),
      note: hit?.note || "",
    });
  }

  return {
    current: order.status as string,
    steps,
    events: rawHistory.map((e) => ({
      status: e.status,
      at: formatTimelineAt(e.at),
      note: e.note || "",
    })),
  };
}

export async function restoreStock(
  lines: { productId: string; qty: number }[],
) {
  await connectDb();
  for (const line of lines) {
    await Product.updateOne(
      { _id: line.productId },
      { $inc: { stock: line.qty } },
    );
  }
}

export async function serializeOrderDetailed(
  // Mongoose docs are wider than our DTO; keep this permissive
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  order: any,
  opts?: { includeDeliveryOtp?: boolean },
) {
  const includeOtp = opts?.includeDeliveryOtp === true;
  const base = serializeOrder(order, { includeDeliveryOtp: includeOtp });
  let partner: { id: string; name: string; phone: string; zone: string } | null =
    null;
  if (order.partnerId) {
    const p = await Partner.findById(order.partnerId).lean();
    if (p) {
      partner = {
        id: String(p._id),
        name: p.name,
        phone: p.phone,
        zone: p.zone || "",
      };
    }
  }

  let customer: { id: string; name: string; email: string; phone: string } | null =
    null;
  if (order.userId) {
    const u = await User.findById(order.userId).lean();
    if (u) {
      customer = {
        id: String(u._id),
        name: u.name || order.address?.fullName || "",
        email: u.email,
        phone: u.phone || order.address?.phone || "",
      };
    }
  }

  return {
    ...base,
    partnerId: order.partnerId ? String(order.partnerId) : null,
    partner,
    customer,
    notes: order.notes || "",
    razorpayPaymentId: order.razorpayPaymentId || null,
    canCancel: canCancelStatus(order.status),
    addressLabel: formatAddress(order.address),
    requiresDeliveryOtp: Boolean(order.deliveryOtp),
    timeline: buildOrderTimeline(order),
  };
}

export function formatAddress(
  address?: {
    line1?: string | null;
    landmark?: string | null;
    city?: string | null;
    pincode?: string | null;
  } | null,
) {
  if (!address) return "";
  return [
    address.line1,
    address.landmark,
    address.city,
    address.pincode,
  ]
    .filter(Boolean)
    .join(", ");
}

export async function assignPartnerToOrder(opts: {
  orderId: string;
  partnerId: string;
}) {
  await connectDb();
  const partner = await Partner.findOne({
    _id: opts.partnerId,
    active: true,
  });
  if (!partner) throw new Error("Partner not found or inactive");

  const order = await Order.findById(opts.orderId);
  if (!order) throw new Error("Order not found");
  if (!["Confirmed", "Paid", "Assigned"].includes(order.status)) {
    throw new Error("Order cannot be assigned in its current status");
  }

  order.partnerId = partner._id as Types.ObjectId;
  order.status = "Assigned";
  pushStatusEvent(order, "Assigned");
  await order.save();

  await notifyCustomerStatus({
    userId: order.userId,
    orderNumber: order.orderNumber,
    status: "Assigned",
    deliveryOtp: order.deliveryOtp,
  });

  await sendTelegramAlert(
    [
      `📦 Assigned ${order.orderNumber}`,
      `Partner: ${partner.name} · ${partner.zone || "—"}`,
      `Customer: ${order.address?.fullName || "—"}`,
      `Total: ${formatInr(order.amounts?.total ?? 0)}`,
    ].join("\n"),
  );

  return serializeOrderDetailed(order);
}

export async function cancelOrder(opts: {
  orderId: string;
  reason?: string;
  by: "admin" | "customer";
  userId?: string;
}) {
  await connectDb();
  const order = await Order.findById(opts.orderId);
  if (!order) throw new Error("Order not found");

  if (opts.by === "customer" && String(order.userId) !== opts.userId) {
    throw new Error("Order not found");
  }

  if (!canCancelStatus(order.status)) {
    throw new Error("Order can only be cancelled before pickup");
  }

  // Stock locked on COD place / online capture
  const stockLocked =
    order.paymentStatus === "paid" ||
    order.paymentStatus === "cod_pending" ||
    ["Paid", "Confirmed", "Assigned"].includes(order.status);

  if (stockLocked) {
    await restoreStock(
      (order.items as { productId: unknown; qty: number }[]).map((i) => ({
        productId: String(i.productId),
        qty: i.qty,
      })),
    );
  }

  let refunded = false;
  if (
    order.paymentStatus === "paid" &&
    order.razorpayPaymentId &&
    order.paymentMethod !== "cod"
  ) {
    try {
      await refundRazorpayPayment(
        order.razorpayPaymentId,
        order.amounts?.total ?? 0,
      );
      order.paymentStatus = "refunded";
      refunded = true;
    } catch (err) {
      console.error("Razorpay refund failed", err);
      throw new Error(
        "Could not refund payment. Cancel aborted — try again or refund in Razorpay dashboard.",
      );
    }
  } else if (order.paymentMethod === "cod") {
    order.paymentStatus = "failed";
  }

  order.status = "Cancelled";
  pushStatusEvent(
    order,
    "Cancelled",
    opts.reason?.trim() || `Cancelled by ${opts.by}`,
  );
  if (opts.reason?.trim()) {
    order.notes = [order.notes, `Cancel (${opts.by}): ${opts.reason.trim()}`]
      .filter(Boolean)
      .join("\n");
  }
  await order.save();

  await notifyCustomerStatus({
    userId: order.userId,
    orderNumber: order.orderNumber,
    status: "Cancelled",
    extraNote: opts.reason,
  });

  await sendTelegramAlert(
    [
      `❌ Cancelled ${order.orderNumber}`,
      `By: ${opts.by}`,
      refunded ? "Refund: initiated" : `Payment: ${order.paymentStatus}`,
      opts.reason ? `Reason: ${opts.reason}` : "",
    ]
      .filter(Boolean)
      .join("\n"),
  );

  return serializeOrderDetailed(order);
}

export async function updatePartnerOrderStatus(opts: {
  orderId: string;
  partnerUserId: string;
  status: OrderStatus;
  notes?: string;
  deliveryOtp?: string;
}) {
  await connectDb();
  const partner = await Partner.findOne({
    userId: opts.partnerUserId,
    active: true,
  });
  if (!partner) throw new Error("Partner profile not found");

  const order = await Order.findById(opts.orderId);
  if (!order) throw new Error("Order not found");
  if (!order.partnerId || String(order.partnerId) !== String(partner._id)) {
    throw new Error("Order is not assigned to you");
  }

  const allowed = nextPartnerStatuses(order.status);
  if (!allowed.includes(opts.status)) {
    throw new Error(
      `Cannot move from ${order.status} to ${opts.status}`,
    );
  }

  if (opts.status === "Failed" && !opts.notes?.trim()) {
    throw new Error("Add a failure reason");
  }

  if (opts.status === "Delivered" && order.deliveryOtp) {
    const given = (opts.deliveryOtp || "").replace(/\s/g, "");
    if (!given) {
      throw new Error("Ask the customer for their delivery OTP");
    }
    if (given !== order.deliveryOtp) {
      throw new Error("Incorrect delivery OTP");
    }
    order.deliveryOtpVerifiedAt = new Date();
  }

  order.status = opts.status;
  pushStatusEvent(order, opts.status, opts.notes);
  if (opts.notes?.trim()) {
    order.notes = [order.notes, opts.notes.trim()].filter(Boolean).join("\n");
  }
  await order.save();

  await notifyCustomerStatus({
    userId: order.userId,
    orderNumber: order.orderNumber,
    status: opts.status,
    deliveryOtp: order.deliveryOtp,
    extraNote: opts.status === "Failed" ? opts.notes : undefined,
  });

  await sendTelegramAlert(
    [
      `🚚 ${order.orderNumber} → ${opts.status}`,
      `Partner: ${partner.name}`,
      opts.status === "Delivered" && order.deliveryOtp
        ? "OTP verified"
        : "",
      opts.notes?.trim() ? `Note: ${opts.notes.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n"),
  );

  return serializeOrderDetailed(order);
}

export { PARTNER_FLOW };

export type AdminOrderListItem = Awaited<
  ReturnType<typeof serializeOrderDetailed>
>;
