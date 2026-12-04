import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/require";
import { User } from "@/models/User";

type Params = Promise<{ id: string }>;

const patchSchema = z.object({
  active: z.boolean().optional(),
  name: z.string().optional(),
  phone: z.string().optional(),
});

export async function PATCH(req: Request, { params }: { params: Params }) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  try {
    const { id } = await params;
    const body = patchSchema.parse(await req.json());

    await connectDb();
    const admin = await User.findOne({ _id: id, role: "admin" });
    if (!admin) {
      return NextResponse.json(
        { ok: false, message: "Admin not found" },
        { status: 404 },
      );
    }

    if (body.active === false && String(admin._id) === auth.session.userId) {
      return NextResponse.json(
        { ok: false, message: "You cannot deactivate your own account" },
        { status: 400 },
      );
    }

    if (typeof body.active === "boolean") admin.active = body.active;
    if (typeof body.name === "string") admin.name = body.name;
    if (typeof body.phone === "string") admin.phone = body.phone;
    await admin.save();

    return NextResponse.json({
      ok: true,
      admin: {
        id: String(admin._id),
        email: admin.email,
        name: admin.name,
        phone: admin.phone,
        active: admin.active,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Update failed";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}
