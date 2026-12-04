import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require";
import { connectDb } from "@/lib/db";
import { serializeOrderDetailed } from "@/lib/order-ops";
import { Order } from "@/models/Order";

export async function GET(req: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  try {
    await connectDb();
    const { searchParams } = new URL(req.url);
    const filter = searchParams.get("filter") || "all";

    const query: Record<string, unknown> = {};
    if (filter === "needs_assign") {
      query.status = { $in: ["Confirmed", "Paid"] };
    } else if (filter === "active") {
      query.status = {
        $in: ["Assigned", "Picked", "Out for Delivery"],
      };
    } else if (filter === "done") {
      query.status = { $in: ["Delivered", "Cancelled", "Failed"] };
    }

    const orders = await Order.find(query).sort({ createdAt: -1 }).limit(100);
    const detailed = await Promise.all(
      orders.map((o) =>
        serializeOrderDetailed(o, { includeDeliveryOtp: true }),
      ),
    );

    return NextResponse.json({ ok: true, orders: detailed });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load orders";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}
