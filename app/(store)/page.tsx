import Image from "next/image";
import Link from "next/link";
import { ProductTile } from "@/components/store/ProductTile";
import { listProducts } from "@/lib/catalog";
import { formatInr } from "@/lib/money";

export default async function HomePage() {
  const products = await listProducts();
  const vegetables = products.filter((p) => p.type === "vegetable");
  const seeds = products.filter((p) => p.type === "seed");
  const picks = products.slice(0, 4);

  return (
    <>
      <div className="w-full px-4 py-8 sm:px-6 lg:px-8">
        <section id="vegetables" className="scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-3xl text-ink sm:text-4xl">
                Vegetables
              </h1>
              <p className="mt-1 text-sm text-ink-muted">
                {vegetables.length} in stock today
              </p>
            </div>
            <Link
              href="/shop?type=vegetable"
              className="text-sm text-leaf underline-offset-4 hover:underline"
            >
              See all
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4">
            {vegetables.map((product, index) => (
              <ProductTile
                key={product.id}
                product={product}
                priority={index < 4}
              />
            ))}
          </div>
        </section>

        <section
          id="seeds"
          className="scroll-mt-24 mt-14 border-t border-line pt-12"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-3xl text-ink sm:text-4xl">
                Seeds
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Packets for kitchen gardens · {seeds.length} varieties
              </p>
            </div>
            <Link
              href="/shop?type=seed"
              className="text-sm text-leaf underline-offset-4 hover:underline"
            >
              See all
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4">
            {seeds.map((product) => (
              <ProductTile key={product.id} product={product} />
            ))}
          </div>
        </section>
      </div>

      {/* Full-width organic banner */}
      <section className="w-full bg-leaf text-[#f3faf5]">
        <div className="flex w-full flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 sm:py-16 lg:flex-row lg:items-center lg:px-8 lg:py-20">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#9ec9ad]">
              Our promise
            </p>
            <h2 className="mt-3 font-display text-5xl leading-none tracking-tight sm:text-6xl md:text-7xl">
              100% Organic
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#c5e0d0] sm:text-lg">
              No synthetic pesticides. No mystery sourcing. Every vegetable and
              seed packet on Nakai Organic is grown and packed the clean way.
            </p>
          </div>
          <Link
            href="/about"
            className="btn border border-[#c5e0d0]/50 bg-transparent px-6 py-3 text-[#f3faf5] hover:bg-white/10"
          >
            Know more
          </Link>
        </div>
      </section>

      {/* Delivery + order strip */}
      <section className="w-full border-b border-line bg-bg-deep/50">
        <div className="grid w-full gap-0 md:grid-cols-3">
          {[
            {
              title: "Same-day slots",
              copy: "Order by noon, get fresh produce the same evening in service zones.",
            },
            {
              title: "Our partners only",
              copy: "No third-party courier. Nakai Organic partners pack and deliver themselves.",
            },
            {
              title: "Pay with Razorpay",
              copy: "UPI, cards, netbanking, or COD. Email + password login.",
            },
          ].map((item, i) => (
            <div
              key={item.title}
              className={`px-4 py-10 sm:px-6 lg:px-8 ${
                i < 2 ? "border-b border-line md:border-b-0 md:border-r" : ""
              }`}
            >
              <p className="text-xs tracking-[0.14em] text-harvest">
                0{i + 1}
              </p>
              <h3 className="mt-3 font-display text-2xl text-ink">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {item.copy}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Quick picks */}
      <section className="w-full px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-3xl text-ink sm:text-4xl">
              Quick picks
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Frequently ordered · ready to add
            </p>
          </div>
          <Link
            href="/shop"
            className="text-sm text-leaf underline-offset-4 hover:underline"
          >
            Browse shop
          </Link>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {picks.map((product) => (
            <Link
              key={product.id}
              href={`/shop/${product.slug}`}
              className="flex items-center gap-4 bg-[#e7efe4] p-3 transition-colors hover:bg-[#dce8d8]"
            >
              <div className="relative h-20 w-20 shrink-0 overflow-hidden bg-bg-deep">
                <Image
                  src={product.image}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-xl text-ink">
                  {product.name}
                </p>
                <p className="mt-1 text-sm font-semibold text-leaf">
                  {formatInr(product.price)}
                  <span className="font-normal text-ink-muted">
                    {" "}
                    / {product.unit}
                  </span>
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Grow at home CTA */}
      <section className="w-full bg-soil text-[#f0ebe3]">
        <div className="grid w-full lg:grid-cols-2">
          <div className="relative min-h-[260px] lg:min-h-[360px]">
            <Image
              src="/products/seeds-garden.jpg"
              alt=""
              fill
              className="object-cover"
              sizes="(max-width:1024px) 100vw, 50vw"
            />
          </div>
          <div className="flex flex-col justify-center px-4 py-12 sm:px-6 lg:px-12">
            <p className="text-xs uppercase tracking-[0.16em] text-[#b9ad9c]">
              Grow your own
            </p>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl">
              Seeds for the balcony &amp; backyard
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#d7cfc4]">
              Tomato, coriander, spinach and more — open-pollinated packets with
              simple sowing notes. Start a kitchen patch this season.
            </p>
            <Link href="/shop?type=seed" className="btn btn-harvest mt-8 w-fit">
              Shop seeds
            </Link>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="w-full border-t border-line px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-3xl text-ink sm:text-4xl">
              Ready to order?
            </h2>
            <p className="mt-2 text-ink-muted">
              Login with email and checkout in minutes.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/shop" className="btn btn-primary">
              Start shopping
            </Link>
            <Link href="/login" className="btn btn-ghost">
              Login / Sign up
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
