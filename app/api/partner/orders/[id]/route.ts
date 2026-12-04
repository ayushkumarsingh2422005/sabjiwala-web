import { NextResponse } from "next/server";
import { z } from "zod";
import { requirePartner } from "@/lib/auth/require";
import { connectDb } from "@/lib/db";
import {
  nextPartnerStatuses,
  serializeOrderDetailed,
  updatePartnerOrderStatus,
  type OrderStatus,
} from "@/lib/order-ops";
import { Order } from "@/models/Order";
import { Partner } from "@/models/Partner";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const auth = await requirePartner();
  if ("error" in auth) return auth.error;

  try {
    const { id } = await ctx.params;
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

    const order = await Order.findById(id);
    if (!order || String(order.partnerId) !== String(partner._id)) {
      return NextResponse.json(
        { ok: false, message: "Order not found" },
        { status: 404 },
      );
    }

    const detailed = await serializeOrderDetailed(order);
    return NextResponse.json({
      ok: true,
      order: detailed,
      nextStatuses: nextPartnerStatuses(order.status),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}

const patchSchema = z.object({
  status: z.enum([
    "Assigned",
    "Picked",
    "Out for Delivery",
    "Delivered",
    "Failed",
  ]),
  notes: z.string().optional(),
  deliveryOtp: z.string().optional(),
});

export async function PATCH(req: Request, ctx: Ctx) {
  const auth = await requirePartner();
  if ("error" in auth) return auth.error;

  try {
    const { id } = await ctx.params;
    const body = patchSchema.parse(await req.json());
    const order = await updatePartnerOrderStatus({
      orderId: id,
      partnerUserId: auth.session.userId,
      status: body.status as OrderStatus,
      notes: body.notes,
      deliveryOtp: body.deliveryOtp,
    });
    return NextResponse.json({
      ok: true,
      order,
      nextStatuses: nextPartnerStatuses(order.status),
      message: `Marked ${body.status}`,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Update failed";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}
