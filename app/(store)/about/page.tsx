import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description:
    "Nakai Organic sells organic vegetables and garden seeds, delivered by our own partners.",
};

export default function AboutPage() {
  return (
    <div className="w-full px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs uppercase tracking-[0.16em] text-ink-muted">About</p>
      <h1 className="mt-2 font-display text-3xl text-ink sm:text-5xl md:text-6xl">
        Fresh produce.
        <br />
        Our own delivery.
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-muted">
        Nakai Organic is a direct organic marketplace for vegetables and kitchen-garden
        seeds. We pack orders in-house and send them with Nakai Organic delivery
        partners — no external courier.
      </p>

      <div className="relative mt-12 aspect-[16/10] min-h-[180px] overflow-hidden bg-bg-deep sm:aspect-[21/9] sm:min-h-[220px]">
        <Image
          src="/products/market-veg.jpg"
          alt="Fresh market vegetables"
          fill
          priority
          className="object-cover"
          sizes="(max-width:1200px) 100vw, 1152px"
        />
      </div>

      <div className="mt-14 grid gap-12 md:grid-cols-2">
        <section>
          <h2 className="font-display text-3xl text-ink">What we sell</h2>
          <ul className="mt-5 space-y-4 text-ink-muted leading-relaxed">
            <li className="border-t border-line pt-4">
              <span className="font-medium text-ink">Organic vegetables</span> —
              seasonal farm produce by the kg, bunch, or piece.
            </li>
            <li className="border-t border-line pt-4">
              <span className="font-medium text-ink">Garden seeds</span> —
              heirloom and open-pollinated packets for home growers.
            </li>
            <li className="border-t border-line pt-4">
              <span className="font-medium text-ink">Live stock</span> — what you
              see in the shop is what we can pack today.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-3xl text-ink">How ordering works</h2>
          <ol className="mt-5 space-y-4 text-ink-muted leading-relaxed">
            <li className="border-t border-line pt-4">
              <span className="text-harvest">01</span> · Browse and add to cart
            </li>
            <li className="border-t border-line pt-4">
              <span className="text-harvest">02</span> · Login with email, pay
              via Razorpay or COD
            </li>
            <li className="border-t border-line pt-4">
              <span className="text-harvest">03</span> · A Nakai Organic partner
              picks up and delivers to your door
            </li>
          </ol>
        </section>
      </div>

      <section className="mt-14 border-t border-line pt-12">
        <h2 className="font-display text-3xl text-ink">Why in-house delivery</h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-ink-muted">
          Produce travels better when the same team that packs it also carries
          it. Our partners update order status themselves so you and our kitchen
          stay in sync — from assigned to delivered.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-primary">
            Shop now
          </Link>
          <Link href="/login" className="btn btn-ghost">
            Login / Sign up
          </Link>
        </div>
      </section>
    </div>
  );
}
