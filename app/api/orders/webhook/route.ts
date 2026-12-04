import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { finalizePaidOrder } from "@/lib/orders";
import { verifyRazorpayWebhook } from "@/lib/razorpay";
import { Order } from "@/models/Order";

export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature") || "";

  if (!verifyRazorpayWebhook(rawBody, signature)) {
    return NextResponse.json(
      { ok: false, message: "Invalid signature" },
      { status: 400 },
    );
  }

  try {
    const payload = JSON.parse(rawBody) as {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            status?: string;
          };
        };
      };
    };

    const event = payload.event || "";
    const payment = payload.payload?.payment?.entity;
    if (
      event === "payment.captured" &&
      payment?.order_id &&
      payment.id &&
      payment.status === "captured"
    ) {
      await connectDb();
      const order = await Order.findOne({ razorpayOrderId: payment.order_id });
      if (order && order.paymentStatus !== "paid") {
        await finalizePaidOrder(String(order._id), payment.id);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Razorpay webhook error", err);
    return NextResponse.json({ ok: true });
  }
}
