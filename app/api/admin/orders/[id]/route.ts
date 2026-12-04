import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/require";
import { connectDb } from "@/lib/db";
import {
  assignPartnerToOrder,
  cancelOrder,
  serializeOrderDetailed,
} from "@/lib/order-ops";
import { Order } from "@/models/Order";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  try {
    const { id } = await ctx.params;
    await connectDb();
    const order = await Order.findById(id);
    if (!order) {
      return NextResponse.json(
        { ok: false, message: "Order not found" },
        { status: 404 },
      );
    }
    return NextResponse.json({
      ok: true,
      order: await serializeOrderDetailed(order),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}

const patchSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("assign"),
    partnerId: z.string().min(1),
  }),
  z.object({
    action: z.literal("cancel"),
    reason: z.string().optional(),
  }),
]);

export async function PATCH(req: Request, ctx: Ctx) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  try {
    const { id } = await ctx.params;
    const body = patchSchema.parse(await req.json());

    if (body.action === "assign") {
      const order = await assignPartnerToOrder({
        orderId: id,
        partnerId: body.partnerId,
      });
      return NextResponse.json({
        ok: true,
        order,
        message: "Partner assigned",
      });
    }

    const order = await cancelOrder({
      orderId: id,
      reason: body.reason,
      by: "admin",
    });
    return NextResponse.json({
      ok: true,
      order,
      message: "Order cancelled",
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Update failed";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}
