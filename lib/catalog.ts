import { connection } from "next/server";
import { connectDb } from "@/lib/db";
import { Product } from "@/models/Product";

/** Catalog reads hit Mongo (timestamps use Date) — force request-time render. */
async function ready() {
  await connection();
  await connectDb();
}

export type ProductType = "vegetable" | "seed";

export type CatalogProduct = {
  id: string;
  slug: string;
  name: string;
  type: ProductType;
  unit: string;
  price: number;
  stock: number;
  organic: boolean;
  description: string;
  image: string;
  images: string[];
  active: boolean;
};

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function toCatalogProduct(doc: {
  _id: unknown;
  slug: string;
  name: string;
  type: string;
  unit: string;
  price: number;
  stock: number;
  organic?: boolean | null;
  description?: string | null;
  images?: string[] | null;
  active?: boolean | null;
}): CatalogProduct {
  const images = (doc.images || []).filter(Boolean);
  return {
    id: String(doc._id),
    slug: doc.slug,
    name: doc.name,
    type: doc.type as ProductType,
    unit: doc.unit,
    price: doc.price,
    stock: doc.stock,
    organic: Boolean(doc.organic),
    description: doc.description || "",
    image: images[0] || "/products/tomato.jpg",
    images: images.length ? images : ["/products/tomato.jpg"],
    active: doc.active !== false,
  };
}

export type ListProductsOpts = {
  type?: ProductType;
  organic?: boolean;
  maxPrice?: number;
  sort?: string;
  q?: string;
  includeInactive?: boolean;
  limit?: number;
};

export async function listProducts(opts: ListProductsOpts = {}) {
  await ready();
  const filter: Record<string, unknown> = {};
  if (!opts.includeInactive) filter.active = true;
  if (opts.type) filter.type = opts.type;
  if (opts.organic) filter.organic = true;
  if (opts.maxPrice) filter.price = { $lte: opts.maxPrice };
  if (opts.q?.trim()) {
    filter.$or = [
      { name: { $regex: opts.q.trim(), $options: "i" } },
      { description: { $regex: opts.q.trim(), $options: "i" } },
    ];
  }

  let query = Product.find(filter);
  if (opts.sort === "price-asc") query = query.sort({ price: 1 });
  else if (opts.sort === "price-desc") query = query.sort({ price: -1 });
  else if (opts.sort === "name") query = query.sort({ name: 1 });
  else query = query.sort({ createdAt: -1 });

  if (opts.limit) query = query.limit(opts.limit);

  const rows = await query.lean();
  return rows.map(toCatalogProduct);
}

export async function getProductBySlug(slug: string) {
  await ready();
  const doc = await Product.findOne({ slug, active: true }).lean();
  return doc ? toCatalogProduct(doc) : null;
}

export async function getProductById(id: string) {
  await ready();
  const doc = await Product.findById(id).lean();
  return doc ? toCatalogProduct(doc) : null;
}

export async function ensureUniqueSlug(base: string, excludeId?: string) {
  await connectDb();
  let slug = slugify(base) || `product-${Date.now()}`;
  let n = 0;
  while (true) {
    const candidate = n === 0 ? slug : `${slug}-${n}`;
    const existing = await Product.findOne({
      slug: candidate,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    }).lean();
    if (!existing) return candidate;
    n += 1;
  }
}
