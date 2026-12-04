"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useCart } from "@/components/store/CartProvider";
import { PageLoader, Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import { formatInr } from "@/lib/money";
import type { CatalogProduct } from "@/lib/catalog";

type CartLine = {
  productId: string;
  qty: number;
  product: CatalogProduct;
  lineTotal: number;
};

type CartPayload = {
  items: CartLine[];
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  minOrder: number;
  meetsMinOrder: boolean;
};

export default function CartPage() {
  const toast = useToast();
  const { setQty } = useCart();
  const [cart, setCart] = useState<CartPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [unauthorized, setUnauthorized] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/cart");
      const data = await res.json();
      if (res.status === 401) {
        setUnauthorized(true);
        setCart(null);
        return;
      }
      if (!data.ok) {
        toast.error(data.message || "Could not load cart");
        return;
      }
      setUnauthorized(false);
      setCart(data.cart);
    } catch {
      toast.error("Could not load cart");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  async function updateQty(productId: string, qty: number) {
    setBusyId(productId);
    const ok = await setQty(productId, qty);
    if (ok) await load();
    setBusyId(null);
  }

  if (loading) return <PageLoader label="Loading cart" />;

  if (unauthorized) {
    return (
      <div className="w-full px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl text-ink sm:text-4xl md:text-5xl">Your cart</h1>
        <p className="mt-3 text-ink-muted">Log in to save and checkout your cart.</p>
        <Link href="/login?next=/cart" className="btn btn-primary mt-8">
          Log in
        </Link>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="w-full px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl text-ink sm:text-4xl md:text-5xl">Your cart</h1>
        <p className="mt-3 text-ink-muted">No items yet — pick something fresh.</p>
        <Link href="/shop" className="btn btn-primary mt-8">
          Browse shop
        </Link>
      </div>
    );
  }

  const total = cart.subtotal + cart.deliveryFee;

  return (
    <div className="w-full px-3 py-8 sm:px-6 sm:py-12 lg:px-8">
      <h1 className="font-display text-3xl text-ink sm:text-4xl md:text-5xl">Your cart</h1>
      <p className="mt-2 text-ink-muted">
        {cart.itemCount} item{cart.itemCount === 1 ? "" : "s"}
      </p>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1.4fr_0.8fr]">
        <div className="space-y-0 divide-y divide-line border-y border-line">
          {cart.items.map(({ product, qty, productId, lineTotal }) => (
            <div
              key={productId}
              className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center"
            >
              <div className="relative h-28 w-28 shrink-0 overflow-hidden bg-bg-deep">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  className="object-cover"
                  sizes="112px"
                />
              </div>
              <div className="flex-1">
                <Link
                  href={`/shop/${product.slug}`}
                  className="font-display text-2xl hover:text-leaf"
                >
                  {product.name}
                </Link>
                <p className="mt-1 text-sm text-ink-muted">
                  {formatInr(product.price)} / {product.unit}
                </p>
                <button
                  type="button"
                  className="mt-2 text-xs text-ink-muted underline hover:text-ink"
                  onClick={() => updateQty(productId, 0)}
                >
                  Remove
                </button>
              </div>
              <div className="flex items-center gap-6">
                <div className="flex border border-line bg-surface text-sm">
                  <button
                    type="button"
                    className="px-3 py-2 disabled:opacity-40"
                    disabled={busyId === productId || qty <= 1}
                    onClick={() => updateQty(productId, qty - 1)}
                  >
                    −
                  </button>
                  <span className="flex min-w-10 items-center justify-center border-x border-line px-3 py-2">
                    {busyId === productId ? <Spinner size="sm" /> : qty}
                  </span>
                  <button
                    type="button"
                    className="px-3 py-2 disabled:opacity-40"
                    disabled={
                      busyId === productId || qty >= product.stock
                    }
                    onClick={() => updateQty(productId, qty + 1)}
                  >
                    +
                  </button>
                </div>
                <p className="w-20 text-right font-semibold">
                  {formatInr(lineTotal)}
                </p>
              </div>
            </div>
          ))}
        </div>

        <aside className="h-fit border border-line bg-surface p-6">
          <h2 className="font-display text-2xl">Order summary</h2>
          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-muted">Subtotal</dt>
              <dd>{formatInr(cart.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">Delivery</dt>
              <dd>{formatInr(cart.deliveryFee)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
              <dt>Total</dt>
              <dd>{formatInr(total)}</dd>
            </div>
          </dl>
          {!cart.meetsMinOrder && (
            <p className="mt-4 text-sm text-[#a33b2c]">
              Minimum order is {formatInr(cart.minOrder)}.
            </p>
          )}
          {cart.meetsMinOrder ? (
            <Link href="/checkout" className="btn btn-primary mt-8 w-full">
              Proceed to checkout
            </Link>
          ) : (
            <button type="button" className="btn btn-primary mt-8 w-full" disabled>
              Proceed to checkout
            </button>
          )}
          <Link
            href="/shop"
            className="mt-3 block text-center text-sm text-ink-muted hover:text-ink"
          >
            Continue shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
