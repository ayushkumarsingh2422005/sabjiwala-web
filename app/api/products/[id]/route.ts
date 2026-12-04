import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/require";
import {
  ensureUniqueSlug,
  toCatalogProduct,
} from "@/lib/catalog";
import { connectDb } from "@/lib/db";
import { Product } from "@/models/Product";

type Params = Promise<{ id: string }>;

export async function GET(_req: Request, { params }: { params: Params }) {
  try {
    const { id } = await params;
    await connectDb();
    const product = await Product.findById(id);
    if (!product) {
      return NextResponse.json(
        { ok: false, message: "Product not found" },
        { status: 404 },
      );
    }
    return NextResponse.json({ ok: true, product: toCatalogProduct(product) });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}

const patchSchema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().optional(),
  type: z.enum(["vegetable", "seed"]).optional(),
  unit: z.string().min(1).optional(),
  price: z.number().min(0).optional(),
  stock: z.number().min(0).optional(),
  organic: z.boolean().optional(),
  description: z.string().optional(),
  images: z.array(z.string()).optional(),
  active: z.boolean().optional(),
  stockDelta: z.number().int().optional(),
});

export async function PATCH(req: Request, { params }: { params: Params }) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  try {
    const { id } = await params;
    const body = patchSchema.parse(await req.json());
    await connectDb();
    const product = await Product.findById(id);
    if (!product) {
      return NextResponse.json(
        { ok: false, message: "Product not found" },
        { status: 404 },
      );
    }

    if (typeof body.name === "string") product.name = body.name.trim();
    if (typeof body.type === "string") product.type = body.type;
    if (typeof body.unit === "string") product.unit = body.unit.trim();
    if (typeof body.price === "number") product.price = body.price;
    if (typeof body.organic === "boolean") product.organic = body.organic;
    if (typeof body.description === "string")
      product.description = body.description;
    if (Array.isArray(body.images)) product.images = body.images;
    if (typeof body.active === "boolean") product.active = body.active;

    if (typeof body.stock === "number") product.stock = body.stock;
    if (typeof body.stockDelta === "number") {
      product.stock = Math.max(0, product.stock + body.stockDelta);
    }

    if (typeof body.slug === "string" && body.slug.trim()) {
      product.slug = await ensureUniqueSlug(body.slug, String(product._id));
    }

    await product.save();
    return NextResponse.json({
      ok: true,
      product: toCatalogProduct(product),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Update failed";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Params }) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  try {
    const { id } = await params;
    await connectDb();
    const product = await Product.findById(id);
    if (!product) {
      return NextResponse.json(
        { ok: false, message: "Product not found" },
        { status: 404 },
      );
    }
    // Soft delete — keep history for orders
    product.active = false;
    await product.save();
    return NextResponse.json({
      ok: true,
      product: toCatalogProduct(product),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Delete failed";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}
