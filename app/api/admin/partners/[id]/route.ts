import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/require";
import { Partner } from "@/models/Partner";
import { User } from "@/models/User";

type Params = Promise<{ id: string }>;

const patchSchema = z.object({
  active: z.boolean().optional(),
  name: z.string().optional(),
  phone: z.string().optional(),
  zone: z.string().optional(),
});

export async function PATCH(req: Request, { params }: { params: Params }) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  try {
    const { id } = await params;
    const body = patchSchema.parse(await req.json());

    await connectDb();
    const partner = await Partner.findById(id);
    if (!partner) {
      return NextResponse.json(
        { ok: false, message: "Partner not found" },
        { status: 404 },
      );
    }

    if (typeof body.active === "boolean") partner.active = body.active;
    if (typeof body.name === "string") partner.name = body.name;
    if (typeof body.phone === "string") partner.phone = body.phone;
    if (typeof body.zone === "string") partner.zone = body.zone;
    await partner.save();

    if (typeof body.active === "boolean") {
      await User.findByIdAndUpdate(partner.userId, { active: body.active });
    }
    if (typeof body.name === "string" || typeof body.phone === "string") {
      await User.findByIdAndUpdate(partner.userId, {
        ...(typeof body.name === "string" ? { name: body.name } : {}),
        ...(typeof body.phone === "string" ? { phone: body.phone } : {}),
      });
    }

    return NextResponse.json({
      ok: true,
      partner: {
        id: String(partner._id),
        name: partner.name,
        phone: partner.phone,
        zone: partner.zone,
        active: partner.active,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Update failed";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}
