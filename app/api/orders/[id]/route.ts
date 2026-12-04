import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth/require";
import { connectDb } from "@/lib/db";
import { serializeOrderDetailed } from "@/lib/order-ops";
import { ensureDeliveryOtp } from "@/lib/orders";
import { Order } from "@/models/Order";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const auth = await requireSession();
  if ("error" in auth) return auth.error;

  try {
    const { id } = await ctx.params;
    await connectDb();
    const order = await Order.findOne({
      _id: id,
      userId: auth.session.userId,
    });
    if (!order) {
      return NextResponse.json(
        { ok: false, message: "Order not found" },
        { status: 404 },
      );
    }

    order.deliveryOtp = await ensureDeliveryOtp(order);

    return NextResponse.json({
      ok: true,
      order: await serializeOrderDetailed(order, {
        includeDeliveryOtp: true,
      }),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}
