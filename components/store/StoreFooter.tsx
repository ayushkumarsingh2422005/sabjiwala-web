import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export function StoreFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-soil text-[#f0ebe3]">
      <div className="grid w-full gap-8 px-4 py-10 sm:gap-10 sm:px-6 sm:py-14 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <BrandLogo
            href="/"
            height={48}
            wordmarkClassName="font-display text-2xl text-[#f0ebe3] sm:text-3xl"
          />
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#d7cfc4]">
            Organic vegetables and garden seeds, packed fresh and delivered by
            our own partners — no third-party logistics.
          </p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#b9ad9c]">
            Explore
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link href="/shop">All products</Link>
            </li>
            <li>
              <Link href="/shop?type=vegetable">Vegetables</Link>
            </li>
            <li>
              <Link href="/shop?type=seed">Seeds</Link>
            </li>
            <li>
              <Link href="/orders">Track order</Link>
            </li>
            <li>
              <Link href="/about">About</Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#b9ad9c]">
            Account
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link href="/login">Customer login / sign up</Link>
            </li>
            <li>
              <Link href="/partner/login">Partner login</Link>
            </li>
            <li>
              <Link href="/admin/login">Admin login</Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-[#b9ad9c]">
        Nakai Organic · nakaiseed.com
      </div>
    </footer>
  );
}
