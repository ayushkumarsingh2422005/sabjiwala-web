import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth/require";
import {
  addCartItem,
  clearCart,
  getCartView,
  setCartItem,
} from "@/lib/cart";

export async function GET() {
  const auth = await requireSession();
  if ("error" in auth) return auth.error;

  try {
    const cart = await getCartView(auth.session.userId);
    return NextResponse.json({ ok: true, cart });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load cart";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}

const postSchema = z.object({
  productId: z.string().min(1),
  qty: z.number().int().min(1).optional().default(1),
});

export async function POST(req: Request) {
  const auth = await requireSession();
  if ("error" in auth) return auth.error;

  try {
    const body = postSchema.parse(await req.json());
    const cart = await addCartItem(
      auth.session.userId,
      body.productId,
      body.qty,
    );
    return NextResponse.json({ ok: true, cart, message: "Added to cart" });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not add item";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}

const patchSchema = z.object({
  productId: z.string().min(1),
  qty: z.number().int().min(0),
});

export async function PATCH(req: Request) {
  const auth = await requireSession();
  if ("error" in auth) return auth.error;

  try {
    const body = patchSchema.parse(await req.json());
    const cart = await setCartItem(
      auth.session.userId,
      body.productId,
      body.qty,
    );
    return NextResponse.json({ ok: true, cart });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not update cart";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}

export async function DELETE() {
  const auth = await requireSession();
  if ("error" in auth) return auth.error;

  try {
    await clearCart(auth.session.userId);
    const cart = await getCartView(auth.session.userId);
    return NextResponse.json({ ok: true, cart });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not clear cart";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}
