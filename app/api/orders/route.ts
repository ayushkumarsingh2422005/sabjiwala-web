import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth/require";
import { connectDb } from "@/lib/db";
import { clearCart } from "@/lib/cart";
import { serializeOrderDetailed } from "@/lib/order-ops";
import {
  buildOrderFromCart,
  decrementStock,
  ensureDeliveryOtp,
  makeDeliveryOtp,
  notifyOrderPlaced,
  pruneUnpaidOnlineDrafts,
  serializeOrder,
  type PaymentMethod,
} from "@/lib/orders";
import {
  createRazorpayOrder,
  getRazorpayPublicKey,
  isRazorpayConfigured,
} from "@/lib/razorpay";
import { Order } from "@/models/Order";
import { User } from "@/models/User";

export async function GET() {
  const auth = await requireSession();
  if ("error" in auth) return auth.error;

  try {
    await connectDb();
    const orders = await Order.find({ userId: auth.session.userId })
      .sort({ createdAt: -1 })
      .limit(50);

    // Backfill OTP once for older orders — never rotate existing codes
    for (const order of orders) {
      order.deliveryOtp = await ensureDeliveryOtp(order);
    }

    const detailed = await Promise.all(
      orders.map((o) =>
        serializeOrderDetailed(o, { includeDeliveryOtp: true }),
      ),
    );
    return NextResponse.json({
      ok: true,
      orders: detailed,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load orders";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}

const addressSchema = z.object({
  fullName: z.string().min(1),
  phone: z.string().min(10),
  line1: z.string().min(1),
  landmark: z.string().optional().default(""),
  city: z.string().min(1),
  pincode: z.string().min(6),
  zone: z.string().optional().default(""),
});

const postSchema = z.object({
  paymentMethod: z.enum(["upi", "card", "netbanking", "wallet", "cod"]),
  address: addressSchema,
  saveAddress: z.boolean().optional().default(true),
});

export async function POST(req: Request) {
  const auth = await requireSession();
  if ("error" in auth) return auth.error;

  try {
    const body = postSchema.parse(await req.json());
    const paymentMethod = body.paymentMethod as PaymentMethod;
    const address = {
      ...body.address,
      phone: body.address.phone.replace(/\s/g, ""),
      landmark: body.address.landmark || "",
      zone: body.address.zone || "",
    };

    await connectDb();
    const user = await User.findById(auth.session.userId);
    if (!user || !user.active) {
      return NextResponse.json(
        { ok: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    if (body.saveAddress) {
      user.name = address.fullName;
      user.phone = address.phone;
      user.addressLine1 = address.line1;
      user.addressLine2 = address.landmark;
      user.city = address.city;
      user.pincode = address.pincode;
      user.zone = address.zone || "";
      await user.save();
    }

    const built = await buildOrderFromCart({
      userId: auth.session.userId,
      paymentMethod,
      address,
    });

    if (paymentMethod === "cod") {
      await decrementStock(
        built.cart.items.map((i) => ({
          productId: i.productId,
          qty: i.qty,
        })),
      );

      const deliveryOtp = makeDeliveryOtp();
      const placedAt = new Date();
      const order = await Order.create({
        orderNumber: built.orderNumber,
        userId: auth.session.userId,
        items: built.items,
        address,
        amounts: built.amounts,
        paymentMethod: "cod",
        paymentStatus: "cod_pending",
        status: "Confirmed",
        deliveryOtp,
        statusHistory: [
          { status: "Placed", at: placedAt, note: "" },
          { status: "Confirmed", at: placedAt, note: "Cash on delivery" },
        ],
      });

      await clearCart(auth.session.userId);
      await notifyOrderPlaced({
        orderNumber: order.orderNumber,
        total: order.amounts?.total ?? built.amounts.total,
        paymentMethod: "cod",
        paymentStatus: "cod_pending",
        customerName: user.name || user.email,
        customerEmail: user.email,
        deliveryOtp,
      });

      return NextResponse.json({
        ok: true,
        mode: "cod",
        order: serializeOrder(order, { includeDeliveryOtp: true }),
        message: "Order placed",
      });
    }

    if (!isRazorpayConfigured()) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "Online payments are not configured. Please use Cash on Delivery or try again later.",
        },
        { status: 400 },
      );
    }

    // Each "Pay" click used to create a new Placed draft — remove unpaid
    // retries (and stale drafts) so admin only sees real paid/COD orders.
    await pruneUnpaidOnlineDrafts(auth.session.userId);

    const order = await Order.create({
      orderNumber: built.orderNumber,
      userId: auth.session.userId,
      items: built.items,
      address,
      amounts: built.amounts,
      paymentMethod,
      paymentStatus: "pending",
      status: "Placed",
      deliveryOtp: makeDeliveryOtp(),
      statusHistory: [{ status: "Placed", at: new Date(), note: "" }],
    });

    const rzp = await createRazorpayOrder({
      amountInr: built.amounts.total,
      receipt: order.orderNumber,
      notes: {
        orderId: String(order._id),
        orderNumber: order.orderNumber,
      },
    });

    order.razorpayOrderId = rzp.id;
    await order.save();

    return NextResponse.json({
      ok: true,
      mode: "online",
      order: serializeOrder(order),
      razorpay: {
        key: getRazorpayPublicKey(),
        orderId: rzp.id,
        amount: rzp.amount,
        currency: rzp.currency,
        name: "Nakai Organic",
        description: `Order ${order.orderNumber}`,
        prefill: {
          name: address.fullName,
          email: user.email,
          contact: address.phone,
        },
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Checkout failed";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}
