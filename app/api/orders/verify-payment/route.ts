import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth/require";
import { connectDb } from "@/lib/db";
import { finalizePaidOrder, serializeOrder } from "@/lib/orders";
import { verifyRazorpayPayment } from "@/lib/razorpay";
import { Order } from "@/models/Order";

const schema = z.object({
  orderId: z.string().min(1),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});

export async function POST(req: Request) {
  const auth = await requireSession();
  if ("error" in auth) return auth.error;

  try {
    const body = schema.parse(await req.json());
    await connectDb();

    const order = await Order.findOne({
      _id: body.orderId,
      userId: auth.session.userId,
    });
    if (!order) {
      return NextResponse.json(
        { ok: false, message: "Order not found" },
        { status: 404 },
      );
    }

    if (order.razorpayOrderId !== body.razorpayOrderId) {
      return NextResponse.json(
        { ok: false, message: "Payment order mismatch" },
        { status: 400 },
      );
    }

    const valid = verifyRazorpayPayment({
      orderId: body.razorpayOrderId,
      paymentId: body.razorpayPaymentId,
      signature: body.razorpaySignature,
    });
    if (!valid) {
      order.paymentStatus = "failed";
      order.status = "Failed";
      await order.save();
      return NextResponse.json(
        { ok: false, message: "Payment verification failed" },
        { status: 400 },
      );
    }

    const paid = await finalizePaidOrder(
      String(order._id),
      body.razorpayPaymentId,
    );

    return NextResponse.json({
      ok: true,
      order: serializeOrder(paid),
      message: "Payment successful",
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Payment verification failed";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}
