import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require";
import { connectDb } from "@/lib/db";
import { Order } from "@/models/Order";
import { User } from "@/models/User";

export async function GET(req: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  try {
    await connectDb();
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") || "").trim().toLowerCase();

    const filter: Record<string, unknown> = { role: "customer" };
    if (q) {
      filter.$or = [
        { email: { $regex: q, $options: "i" } },
        { name: { $regex: q, $options: "i" } },
        { phone: { $regex: q, $options: "i" } },
      ];
    }

    const users = await User.find(filter).sort({ createdAt: -1 }).limit(200);
    const ids = users.map((u) => u._id);

    const stats = await Order.aggregate([
      { $match: { userId: { $in: ids } } },
      {
        $group: {
          _id: "$userId",
          orderCount: { $sum: 1 },
          totalSpent: { $sum: "$amounts.total" },
          ongoing: {
            $sum: {
              $cond: [
                {
                  $in: [
                    "$status",
                    [
                      "Placed",
                      "Paid",
                      "Confirmed",
                      "Assigned",
                      "Picked",
                      "Out for Delivery",
                    ],
                  ],
                },
                1,
                0,
              ],
            },
          },
          delivered: {
            $sum: {
              $cond: [{ $eq: ["$status", "Delivered"] }, 1, 0],
            },
          },
          cancelled: {
            $sum: {
              $cond: [
                { $in: ["$status", ["Cancelled", "Failed"]] },
                1,
                0,
              ],
            },
          },
          lastOrderAt: { $max: "$createdAt" },
        },
      },
    ]);

    const byUser = new Map(
      stats.map((s) => [String(s._id), s] as const),
    );

    const customers = users.map((u) => {
      const s = byUser.get(String(u._id));
      return {
        id: String(u._id),
        name: u.name || "",
        email: u.email,
        phone: u.phone || "",
        city: u.city || "",
        state: u.state || "",
        pincode: u.pincode || "",
        active: u.active !== false,
        createdAt: u.createdAt
          ? new Date(u.createdAt).toLocaleString("en-IN", {
              dateStyle: "medium",
            })
          : "",
        orderCount: s?.orderCount || 0,
        totalSpent: s?.totalSpent || 0,
        ongoing: s?.ongoing || 0,
        delivered: s?.delivered || 0,
        cancelled: s?.cancelled || 0,
        lastOrderAt: s?.lastOrderAt
          ? new Date(s.lastOrderAt).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            })
          : null,
      };
    });

    return NextResponse.json({ ok: true, customers });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}
