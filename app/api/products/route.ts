import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/require";
import {
  ensureUniqueSlug,
  listProducts,
  toCatalogProduct,
  type ProductType,
} from "@/lib/catalog";
import { connectDb } from "@/lib/db";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type") as ProductType | null;
    const organic = searchParams.get("organic") === "1";
    const max = searchParams.get("max");
    const sort = searchParams.get("sort") || undefined;
    const q = searchParams.get("q") || undefined;
    const includeInactive = searchParams.get("all") === "1";

    if (includeInactive) {
      const auth = await requireAdmin();
      if ("error" in auth) return auth.error;
    }

    const products = await listProducts({
      type: type === "vegetable" || type === "seed" ? type : undefined,
      organic: organic || undefined,
      maxPrice: max ? Number(max) : undefined,
      sort,
      q,
      includeInactive,
    });

    return NextResponse.json({ ok: true, products });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to list";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}

const createSchema = z.object({
  name: z.string().min(1),
  slug: z.string().optional(),
  type: z.enum(["vegetable", "seed"]),
  unit: z.string().min(1),
  price: z.number().min(0),
  stock: z.number().min(0).default(0),
  organic: z.boolean().optional().default(true),
  description: z.string().optional().default(""),
  images: z.array(z.string()).optional().default([]),
  active: z.boolean().optional().default(true),
});

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  try {
    const body = createSchema.parse(await req.json());
    await connectDb();

    const slug = await ensureUniqueSlug(body.slug || body.name);
    const categorySlug = body.type === "seed" ? "seeds" : "vegetables";
    const category = await Category.findOneAndUpdate(
      { slug: categorySlug },
      {
        name: body.type === "seed" ? "Seeds" : "Vegetables",
        slug: categorySlug,
        type: body.type,
        active: true,
      },
      { upsert: true, new: true },
    );

    const product = await Product.create({
      name: body.name.trim(),
      slug,
      type: body.type,
      unit: body.unit.trim(),
      price: body.price,
      stock: body.stock,
      organic: body.organic,
      description: body.description || "",
      images: body.images?.length ? body.images : [],
      categoryId: category._id,
      active: body.active,
    });

    return NextResponse.json({
      ok: true,
      product: toCatalogProduct(product),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}
