import { Suspense } from "react";
import Link from "next/link";
import { ProductTile } from "@/components/store/ProductTile";
import { products, type ProductType } from "@/lib/mock-data";

type ShopParams = {
  type?: string;
  organic?: string;
  sort?: string;
  max?: string;
};

function buildHref(base: ShopParams, patch: Partial<ShopParams>) {
  const next = { ...base, ...patch };
  const qs = new URLSearchParams();
  if (next.type) qs.set("type", next.type);
  if (next.organic === "1") qs.set("organic", "1");
  if (next.sort && next.sort !== "default") qs.set("sort", next.sort);
  if (next.max) qs.set("max", next.max);
  const s = qs.toString();
  return s ? `/shop?${s}` : "/shop";
}

function FilterLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`block px-3 py-2 text-sm transition-colors ${
        active
          ? "bg-ink text-white"
          : "text-ink-muted hover:bg-white/70 hover:text-ink"
      }`}
    >
      {children}
    </Link>
  );
}

async function ShopContent({
  searchParams,
}: {
  searchParams: Promise<ShopParams>;
}) {
  const params = await searchParams;
  const type = params.type as ProductType | undefined;
  const organicOnly = params.organic === "1";
  const maxPrice = params.max ? Number(params.max) : undefined;

  let filtered = [...products];
  if (type) filtered = filtered.filter((p) => p.type === type);
  if (organicOnly) filtered = filtered.filter((p) => p.organic);
  if (maxPrice) filtered = filtered.filter((p) => p.price <= maxPrice);

  const sort = params.sort ?? "default";
  if (sort === "price-asc") filtered.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") filtered.sort((a, b) => b.price - a.price);
  if (sort === "name") filtered.sort((a, b) => a.name.localeCompare(b.name));

  const current: ShopParams = {
    type: params.type,
    organic: params.organic,
    sort: params.sort,
    max: params.max,
  };

  return (
    <div className="flex h-full flex-col overflow-hidden lg:flex-row">
      <aside className="overlay-scroll max-h-[40vh] w-full shrink-0 border-b border-line bg-[#e8efe6] px-4 py-5 sm:px-6 lg:max-h-none lg:h-full lg:w-64 lg:border-b-0 lg:border-r lg:px-5 xl:w-72">
        <p className="text-xs uppercase tracking-[0.14em] text-ink-muted">
          Filters
        </p>

        <div className="mt-5">
          <p className="text-sm font-semibold text-ink">Category</p>
          <div className="mt-2 space-y-0.5">
            <FilterLink
              href={buildHref(current, { type: undefined })}
              active={!type}
            >
              All products
            </FilterLink>
            <FilterLink
              href={buildHref(current, { type: "vegetable" })}
              active={type === "vegetable"}
            >
              Vegetables
            </FilterLink>
            <FilterLink
              href={buildHref(current, { type: "seed" })}
              active={type === "seed"}
            >
              Seeds
            </FilterLink>
          </div>
        </div>

        <div className="mt-7">
          <p className="text-sm font-semibold text-ink">Quality</p>
          <div className="mt-2 space-y-0.5">
            <FilterLink
              href={buildHref(current, {
                organic: organicOnly ? undefined : "1",
              })}
              active={organicOnly}
            >
              Organic only
            </FilterLink>
          </div>
        </div>

        <div className="mt-7">
          <p className="text-sm font-semibold text-ink">Max price</p>
          <div className="mt-2 space-y-0.5">
            {[
              { label: "Any", value: undefined },
              { label: "Under ₹40", value: "40" },
              { label: "Under ₹60", value: "60" },
              { label: "Under ₹80", value: "80" },
            ].map((opt) => (
              <FilterLink
                key={opt.label}
                href={buildHref(current, { max: opt.value })}
                active={(params.max ?? undefined) === opt.value}
              >
                {opt.label}
              </FilterLink>
            ))}
          </div>
        </div>

        <div className="mt-7">
          <p className="text-sm font-semibold text-ink">Sort</p>
          <div className="mt-2 space-y-0.5">
            {[
              { label: "Featured", value: undefined },
              { label: "Price: low to high", value: "price-asc" },
              { label: "Price: high to low", value: "price-desc" },
              { label: "Name A–Z", value: "name" },
            ].map((opt) => (
              <FilterLink
                key={opt.label}
                href={buildHref(current, { sort: opt.value })}
                active={(params.sort ?? undefined) === opt.value}
              >
                {opt.label}
              </FilterLink>
            ))}
          </div>
        </div>

        {(type || organicOnly || params.max || params.sort) && (
          <Link
            href="/shop"
            className="mt-8 inline-block text-sm text-leaf underline-offset-4 hover:underline"
          >
            Clear all
          </Link>
        )}
      </aside>

      <div className="overlay-scroll min-h-0 min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex items-baseline justify-between gap-3">
          <h1 className="font-display text-2xl text-ink sm:text-3xl">
            {type === "vegetable"
              ? "Vegetables"
              : type === "seed"
                ? "Seeds"
                : "All products"}
          </h1>
          <p className="text-sm text-ink-muted">{filtered.length} items</p>
        </div>

        {filtered.length === 0 ? (
          <p className="mt-10 text-ink-muted">No products match these filters.</p>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
            {filtered.map((product, index) => (
              <ProductTile
                key={product.id}
                product={product}
                priority={index < 4}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ShopPage({
  searchParams,
}: {
  searchParams: Promise<ShopParams>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex h-full items-center justify-center text-ink-muted">
          Loading shop…
        </div>
      }
    >
      <ShopContent searchParams={searchParams} />
    </Suspense>
  );
}
