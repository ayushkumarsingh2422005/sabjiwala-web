import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { formatInr, getProduct, products } from "@/lib/mock-data";
import { ProductTile } from "@/components/store/ProductTile";

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

async function ProductContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const related = products
    .filter((p) => p.type === product.type && p.id !== product.id)
    .slice(0, 4);

  return (
    <>
      <Link href="/shop" className="text-sm text-ink-muted hover:text-ink">
        ← Back to shop
      </Link>

      <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-12">
        <div className="relative aspect-square w-full max-w-[320px] shrink-0 overflow-hidden bg-bg-deep sm:max-w-[380px]">
          <Image
            src={product.image}
            alt={product.name}
            fill
            priority
            className="object-cover"
            sizes="380px"
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-center">
          <p className="text-xs uppercase tracking-[0.16em] text-harvest">
            {product.organic ? "Certified organic" : "Farm fresh"} ·{" "}
            {product.type}
          </p>
          <h1 className="mt-3 font-display text-5xl text-ink">{product.name}</h1>
          <p className="mt-4 text-2xl font-semibold text-leaf">
            {formatInr(product.price)}
            <span className="ml-2 text-base font-normal text-ink-muted">
              / {product.unit}
            </span>
          </p>
          <p className="mt-6 max-w-md leading-relaxed text-ink-muted">
            {product.description}
          </p>
          <p className="mt-4 text-sm text-ink">
            In stock: <strong>{product.stock}</strong> {product.unit}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <div className="flex border border-line bg-surface">
              <button type="button" className="px-4 py-3 text-lg">
                −
              </button>
              <span className="flex w-10 items-center justify-center border-x border-line">
                1
              </span>
              <button type="button" className="px-4 py-3 text-lg">
                +
              </button>
            </div>
            <Link href="/cart" className="btn btn-primary">
              Add to cart
            </Link>
          </div>
          <p className="mt-4 text-xs text-ink-muted">
            UI only — cart & checkout wire up in later phases.
          </p>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="font-display text-3xl">You may also like</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
            {related.map((item) => (
              <ProductTile key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export default function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="w-full px-4 py-12 sm:px-6 lg:px-8">
      <Suspense fallback={<p className="text-ink-muted">Loading product…</p>}>
        <ProductContent params={params} />
      </Suspense>
    </div>
  );
}
