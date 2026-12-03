import Image from "next/image";
import Link from "next/link";
import { cartItems, formatInr } from "@/lib/mock-data";

export default function CartPage() {
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.qty,
    0,
  );
  const delivery = 30;
  const total = subtotal + delivery;

  return (
    <div className="w-full px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-5xl text-ink">Your cart</h1>
      <p className="mt-2 text-ink-muted">3 items · mock preview</p>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1.4fr_0.8fr]">
        <div className="space-y-0 divide-y divide-line border-y border-line">
          {cartItems.map(({ product, qty }) => (
            <div
              key={product.id}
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
              </div>
              <div className="flex items-center gap-6">
                <div className="flex border border-line bg-surface text-sm">
                  <span className="px-3 py-2">−</span>
                  <span className="border-x border-line px-3 py-2">{qty}</span>
                  <span className="px-3 py-2">+</span>
                </div>
                <p className="w-20 text-right font-semibold">
                  {formatInr(product.price * qty)}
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
              <dd>{formatInr(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">Delivery</dt>
              <dd>{formatInr(delivery)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
              <dt>Total</dt>
              <dd>{formatInr(total)}</dd>
            </div>
          </dl>
          <Link href="/checkout" className="btn btn-primary mt-8 w-full">
            Proceed to checkout
          </Link>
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
