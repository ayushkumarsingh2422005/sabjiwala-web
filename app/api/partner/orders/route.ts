import { NextResponse } from "next/server";
import { requirePartner } from "@/lib/auth/require";
import { connectDb } from "@/lib/db";
import {
  nextPartnerStatuses,
  serializeOrderDetailed,
} from "@/lib/order-ops";
import { Order } from "@/models/Order";
import { Partner } from "@/models/Partner";

export async function GET() {
  const auth = await requirePartner();
  if ("error" in auth) return auth.error;

  try {
    await connectDb();
    const partner = await Partner.findOne({
      userId: auth.session.userId,
      active: true,
    });
    if (!partner) {
      return NextResponse.json(
        { ok: false, message: "Partner profile not found" },
        { status: 404 },
      );
    }

    const orders = await Order.find({ partnerId: partner._id }).sort({
      createdAt: -1,
    });
    const detailed = await Promise.all(
      orders.map(async (o) => ({
        ...(await serializeOrderDetailed(o)),
        nextStatuses: nextPartnerStatuses(o.status),
      })),
    );

    const stats = {
      assigned: detailed.filter((o) => o.status === "Assigned").length,
      inTransit: detailed.filter((o) =>
        ["Picked", "Out for Delivery"].includes(o.status),
      ).length,
      done: detailed.filter((o) =>
        ["Delivered", "Failed"].includes(o.status),
      ).length,
    };

    const active = detailed.filter((o) =>
      ["Assigned", "Picked", "Out for Delivery"].includes(o.status),
    );

    return NextResponse.json({
      ok: true,
      partner: {
        id: String(partner._id),
        name: partner.name,
        zone: partner.zone,
      },
      stats,
      orders: active.length ? active : detailed.slice(0, 20),
      all: detailed,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}
