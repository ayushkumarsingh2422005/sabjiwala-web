import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require";
import { connectDb } from "@/lib/db";
import { serializeOrderDetailed } from "@/lib/order-ops";
import { Order } from "@/models/Order";
import { User } from "@/models/User";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  try {
    const { id } = await ctx.params;
    await connectDb();

    const user = await User.findOne({ _id: id, role: "customer" });
    if (!user) {
      return NextResponse.json(
        { ok: false, message: "Customer not found" },
        { status: 404 },
      );
    }

    const orders = await Order.find({ userId: user._id }).sort({
      createdAt: -1,
    });
    const detailed = await Promise.all(
      orders.map((o) =>
        serializeOrderDetailed(o, { includeDeliveryOtp: true }),
      ),
    );

    const ongoing = detailed.filter((o) =>
      [
        "Placed",
        "Paid",
        "Confirmed",
        "Assigned",
        "Picked",
        "Out for Delivery",
      ].includes(o.status),
    );
    const done = detailed.filter((o) =>
      ["Delivered", "Cancelled", "Failed"].includes(o.status),
    );

    const totalSpent = detailed
      .filter((o) => o.status === "Delivered" || o.paymentStatus === "paid")
      .reduce((sum, o) => sum + (o.amounts?.total || 0), 0);

    return NextResponse.json({
      ok: true,
      customer: {
        id: String(user._id),
        name: user.name || "",
        email: user.email,
        phone: user.phone || "",
        addressLine1: user.addressLine1 || "",
        addressLine2: user.addressLine2 || "",
        city: user.city || "",
        state: user.state || "",
        pincode: user.pincode || "",
        active: user.active !== false,
        createdAt: user.createdAt
          ? new Date(user.createdAt).toLocaleString("en-IN", {
              dateStyle: "medium",
            })
          : "",
      },
      stats: {
        orderCount: detailed.length,
        ongoing: ongoing.length,
        done: done.length,
        totalSpent,
      },
      orders: detailed,
      ongoing,
      done,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}
