import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth/require";
import { cancelOrder } from "@/lib/order-ops";

type Ctx = { params: Promise<{ id: string }> };

const schema = z.object({
  reason: z.string().optional(),
});

export async function POST(req: Request, ctx: Ctx) {
  const auth = await requireSession();
  if ("error" in auth) return auth.error;

  try {
    const { id } = await ctx.params;
    const body = schema.parse(await req.json().catch(() => ({})));
    const order = await cancelOrder({
      orderId: id,
      reason: body.reason,
      by: "customer",
      userId: auth.session.userId,
    });
    return NextResponse.json({
      ok: true,
      order,
      message: "Order cancelled",
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Cancel failed";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}
