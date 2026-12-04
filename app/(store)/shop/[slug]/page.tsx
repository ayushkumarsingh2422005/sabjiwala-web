import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AddToCartSection } from "@/components/store/AddToCartSection";
import { ProductTile } from "@/components/store/ProductTile";
import { ProductDetailSkeleton } from "@/components/ui/Skeleton";
import { getProductBySlug, listProducts } from "@/lib/catalog";
import { formatInr } from "@/lib/money";

async function ProductContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = (await listProducts({ type: product.type, limit: 8 }))
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  return (
    <>
      <Link href="/shop" className="text-sm text-ink-muted hover:text-ink">
        ← Back to shop
      </Link>

      <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-12">
        <div className="relative mx-auto aspect-square w-full max-w-md shrink-0 overflow-hidden bg-bg-deep lg:mx-0 lg:max-w-[380px]">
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
          <h1 className="mt-3 break-words font-display text-3xl text-ink sm:text-4xl md:text-5xl">
            {product.name}
          </h1>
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

          <AddToCartSection
            productId={product.id}
            maxStock={product.stock}
          />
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
      <Suspense fallback={<ProductDetailSkeleton />}>
        <ProductContent params={params} />
      </Suspense>
    </div>
  );
}
