import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require";
import { connectDb } from "@/lib/db";
import { listProducts } from "@/lib/catalog";
import { serializeOrderDetailed } from "@/lib/order-ops";
import { formatInr } from "@/lib/money";
import { Order } from "@/models/Order";
import { Partner } from "@/models/Partner";

export async function GET() {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  try {
    await connectDb();
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const [
      ordersToday,
      needsAssign,
      activePartners,
      recent,
      products,
    ] = await Promise.all([
      Order.countDocuments({ createdAt: { $gte: start } }),
      Order.countDocuments({ status: { $in: ["Confirmed", "Paid"] } }),
      Partner.countDocuments({ active: true }),
      Order.find().sort({ createdAt: -1 }).limit(5),
      listProducts({ includeInactive: true }),
    ]);

    const lowStock = products.filter((p) => p.stock < 50);
    const recentOrders = await Promise.all(
      recent.map((o) => serializeOrderDetailed(o)),
    );

    const latest = recentOrders[0];
    const telegramPreview = latest
      ? `Latest · ${latest.orderNumber} · ${latest.customer?.name || latest.address.fullName} · ${formatInr(latest.amounts.total)} · ${latest.status}`
      : "No orders yet — Telegram alerts will show here after the first order.";

    return NextResponse.json({
      ok: true,
      stats: {
        ordersToday,
        needsAssign,
        activePartners,
        lowStock: lowStock.length,
      },
      recentOrders,
      lowStock: lowStock.slice(0, 8).map((p) => ({
        id: p.id,
        name: p.name,
        stock: p.stock,
      })),
      telegramPreview,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}
