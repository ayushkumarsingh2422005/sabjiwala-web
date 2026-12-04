import Image from "next/image";
import Link from "next/link";
import { AddToCartButton } from "@/components/store/AddToCartButton";
import type { CatalogProduct } from "@/lib/catalog";
import { formatInr } from "@/lib/money";

const shades = [
  "#e7efe4",
  "#ebe8df",
  "#e4ebe8",
  "#efe9e3",
  "#e6ebe3",
  "#ebe6e8",
  "#e3ebe6",
  "#eeebe4",
];

function shadeFor(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash + id.charCodeAt(i) * (i + 1)) % shades.length;
  }
  return shades[hash];
}

export function ProductTile({
  product,
  priority = false,
}: {
  product: CatalogProduct;
  priority?: boolean;
}) {
  return (
    <article className="group flex min-w-0 flex-col">
      <Link
        href={`/shop/${product.slug}`}
        className="block outline-none focus-visible:ring-2 focus-visible:ring-leaf"
      >
        <div className="relative aspect-square overflow-hidden bg-bg-deep">
          <Image
            src={product.image}
            alt=""
            fill
            priority={priority}
            sizes="(max-width:768px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        </div>
      </Link>
      <div
        className="flex flex-1 flex-col p-2.5 sm:p-4"
        style={{ backgroundColor: shadeFor(product.id) }}
      >
        <Link
          href={`/shop/${product.slug}`}
          className="min-w-0 outline-none focus-visible:ring-2 focus-visible:ring-leaf"
        >
          <h3 className="line-clamp-2 font-display text-base leading-tight text-ink transition-colors group-hover:text-leaf sm:text-xl">
            {product.name}
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted sm:mt-1 sm:text-sm">
            per {product.unit}
          </p>
        </Link>
        <div className="mt-2 flex flex-col gap-2 sm:mt-3 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
          <p className="text-sm font-semibold text-ink sm:text-base">
            {formatInr(product.price)}
          </p>
          <AddToCartButton
            productId={product.id}
            disabled={product.stock < 1}
            label={product.stock < 1 ? "Sold out" : "Add"}
            className="btn btn-primary w-full px-2 py-1.5 text-xs sm:w-auto sm:px-3 sm:py-2 sm:text-sm"
          />
        </div>
      </div>
    </article>
  );
}
