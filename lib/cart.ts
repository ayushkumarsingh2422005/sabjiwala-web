import { Types } from "mongoose";
import { connectDb } from "@/lib/db";
import { toCatalogProduct, type CatalogProduct } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { Cart } from "@/models/Cart";
import { Product } from "@/models/Product";

export type CartLine = {
  productId: string;
  qty: number;
  product: CatalogProduct;
  lineTotal: number;
};

export type CartView = {
  items: CartLine[];
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  codFee: number;
  minOrder: number;
  meetsMinOrder: boolean;
};

export async function getOrCreateCart(userId: string) {
  await connectDb();
  const cart = await Cart.findOneAndUpdate(
    { userId },
    { $setOnInsert: { userId, items: [] } },
    { upsert: true, new: true },
  );
  return cart;
}

export async function getCartView(userId: string): Promise<CartView> {
  await connectDb();
  const [cart, settings] = await Promise.all([
    getOrCreateCart(userId),
    getSettings(),
  ]);

  const rawItems = (cart.items || []) as {
    productId: Types.ObjectId | string;
    qty: number;
  }[];
  const productIds = rawItems.map((i) => i.productId);
  const products = productIds.length
    ? await Product.find({ _id: { $in: productIds }, active: true })
    : [];
  const byId = new Map(products.map((p) => [String(p._id), p]));

  const items: CartLine[] = [];
  let mutated = false;

  for (const row of rawItems) {
    const id = String(row.productId);
    const doc = byId.get(id);
    if (!doc) {
      mutated = true;
      continue;
    }
    const product = toCatalogProduct(doc);
    const qty = Math.min(Math.max(1, row.qty), Math.max(1, product.stock));
    if (qty !== row.qty) mutated = true;
    if (product.stock < 1) {
      mutated = true;
      continue;
    }
    items.push({
      productId: id,
      qty,
      product,
      lineTotal: product.price * qty,
    });
  }

  if (mutated) {
    cart.items = items.map((line) => ({
      productId: new Types.ObjectId(line.productId),
      qty: line.qty,
    }));
    await cart.save();
  }

  const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
  const itemCount = items.reduce((sum, i) => sum + i.qty, 0);

  return {
    items,
    itemCount,
    subtotal,
    deliveryFee: settings.deliveryFee,
    codFee: settings.codFee,
    minOrder: settings.minOrder,
    meetsMinOrder: subtotal >= settings.minOrder,
  };
}

export async function setCartItem(
  userId: string,
  productId: string,
  qty: number,
) {
  if (!Types.ObjectId.isValid(productId)) {
    throw new Error("Invalid product");
  }

  await connectDb();
  const product = await Product.findOne({ _id: productId, active: true });
  if (!product) throw new Error("Product not found");
  if (product.stock < 1) throw new Error("Out of stock");

  const cart = await getOrCreateCart(userId);
  const rows = (cart.items || []) as {
    productId: Types.ObjectId | string;
    qty: number;
  }[];
  const idx = rows.findIndex((i) => String(i.productId) === productId);

  if (qty <= 0) {
    if (idx >= 0) rows.splice(idx, 1);
  } else {
    const nextQty = Math.min(qty, product.stock);
    if (idx >= 0) {
      rows[idx].qty = nextQty;
    } else {
      rows.push({
        productId: new Types.ObjectId(productId),
        qty: nextQty,
      });
    }
  }
  cart.items = rows;

  await cart.save();
  return getCartView(userId);
}

export async function addCartItem(
  userId: string,
  productId: string,
  qty = 1,
) {
  await connectDb();
  const cart = await getOrCreateCart(userId);
  const rows = (cart.items || []) as {
    productId: Types.ObjectId | string;
    qty: number;
  }[];
  const existing = rows.find((i) => String(i.productId) === productId);
  const next = (existing?.qty || 0) + Math.max(1, qty);
  return setCartItem(userId, productId, next);
}

export async function clearCart(userId: string) {
  await connectDb();
  await Cart.findOneAndUpdate({ userId }, { items: [] }, { upsert: true });
}
