import Image from "next/image";
import Link from "next/link";
import { formatInr, type Product } from "@/lib/mock-data";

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
  product: Product;
  priority?: boolean;
}) {
  return (
    <article className="group flex flex-col">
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
        className="flex flex-1 flex-col p-3 sm:p-4"
        style={{ backgroundColor: shadeFor(product.id) }}
      >
        <Link
          href={`/shop/${product.slug}`}
          className="outline-none focus-visible:ring-2 focus-visible:ring-leaf"
        >
          <h3 className="font-display text-xl leading-tight text-ink transition-colors group-hover:text-leaf">
            {product.name}
          </h3>
          <p className="mt-1 text-sm text-ink-muted">per {product.unit}</p>
        </Link>
        <div className="mt-3 flex items-center justify-between gap-2">
          <p className="text-base font-semibold text-ink">
            {formatInr(product.price)}
          </p>
          <Link
            href="/cart"
            className="btn btn-primary px-3 py-2 text-xs sm:text-sm"
          >
            Add
          </Link>
        </div>
      </div>
    </article>
  );
}
