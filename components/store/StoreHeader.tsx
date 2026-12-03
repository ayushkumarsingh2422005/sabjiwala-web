"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

const links = [
  { href: "/", label: "Home", match: (path: string) => path === "/" },
  {
    href: "/shop?type=vegetable",
    label: "Vegetables",
    match: (path: string, type: string | null) =>
      path === "/shop" && type === "vegetable",
  },
  {
    href: "/shop?type=seed",
    label: "Seeds",
    match: (path: string, type: string | null) =>
      path === "/shop" && type === "seed",
  },
  {
    href: "/about",
    label: "About",
    match: (path: string) => path === "/about",
  },
  {
    href: "/orders",
    label: "Orders",
    match: (path: string) => path === "/orders",
  },
];

function useActiveNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const type = searchParams.get("type");
  return { pathname, type };
}

function DesktopNav() {
  const { pathname, type } = useActiveNav();

  return (
    <nav className="hidden items-center gap-1 text-sm md:flex lg:gap-2">
      {links.map((link) => {
        const active = link.match(pathname, type);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`px-2.5 py-1.5 transition-colors lg:px-3 ${
              active
                ? "bg-ink text-white"
                : "text-ink-muted hover:bg-white/60 hover:text-ink"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

function MobileNav({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { pathname, type } = useActiveNav();

  useEffect(() => {
    onClose();
  }, [pathname, type]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!open) return null;

  return (
    <div className="border-t border-line bg-[#e8efe6] md:hidden">
      <nav className="flex flex-col px-2 py-2">
        {links.map((link) => {
          const active = link.match(pathname, type);
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onClose}
              className={`px-3 py-3 text-sm transition-colors ${
                active
                  ? "bg-ink text-white"
                  : "text-ink-muted hover:bg-white/60 hover:text-ink"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

function HeaderInner() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const onCart = pathname === "/cart" || pathname === "/checkout";
  const onLogin = pathname === "/login";

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-[#eef3ec]/95 backdrop-blur-md">
      <div className="flex h-16 w-full items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center border border-line bg-surface text-ink md:hidden"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span className="sr-only">Menu</span>
            <span className="flex w-4 flex-col gap-1">
              <span
                className={`h-0.5 w-full bg-ink transition-transform ${
                  menuOpen ? "translate-y-1.5 rotate-45" : ""
                }`}
              />
              <span
                className={`h-0.5 w-full bg-ink transition-opacity ${
                  menuOpen ? "opacity-0" : ""
                }`}
              />
              <span
                className={`h-0.5 w-full bg-ink transition-transform ${
                  menuOpen ? "-translate-y-1.5 -rotate-45" : ""
                }`}
              />
            </span>
          </button>
          <Link
            href="/"
            className="font-display text-2xl tracking-tight text-ink"
          >
            Nakai Organic
          </Link>
        </div>

        <DesktopNav />

        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className={`btn px-3 py-2 text-sm ${
              onLogin ? "btn-dark" : "btn-ghost"
            }`}
          >
            Login
          </Link>
          <Link
            href="/cart"
            className={`btn px-3 py-2 text-sm ${
              onCart ? "btn-primary" : "btn-dark"
            }`}
          >
            Cart · 3
          </Link>
        </div>
      </div>

      <MobileNav open={menuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  );
}

export function StoreHeader() {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-40 h-16 border-b border-line/80 bg-[#eef3ec]" />
      }
    >
      <HeaderInner />
    </Suspense>
  );
}
