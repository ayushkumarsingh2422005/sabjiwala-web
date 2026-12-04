"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import type { IconType } from "react-icons";
import {
  FiClipboard,
  FiHome,
  FiInfo,
  FiLogIn,
  FiMenu,
  FiShoppingCart,
  FiUser,
  FiX,
} from "react-icons/fi";
import { LuCarrot, LuSprout } from "react-icons/lu";

const links: {
  href: string;
  label: string;
  icon: IconType;
  match: (path: string, type: string | null) => boolean;
}[] = [
  {
    href: "/",
    label: "Home",
    icon: FiHome,
    match: (path) => path === "/",
  },
  {
    href: "/shop?type=vegetable",
    label: "Vegetables",
    icon: LuCarrot,
    match: (path, type) => path === "/shop" && type === "vegetable",
  },
  {
    href: "/shop?type=seed",
    label: "Seeds",
    icon: LuSprout,
    match: (path, type) => path === "/shop" && type === "seed",
  },
  {
    href: "/about",
    label: "About",
    icon: FiInfo,
    match: (path) => path === "/about",
  },
  {
    href: "/orders",
    label: "Orders",
    icon: FiClipboard,
    match: (path) => path === "/orders",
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
        const Icon = link.icon;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 transition-colors lg:px-3 ${
              active
                ? "bg-ink text-white"
                : "text-ink-muted hover:bg-white/60 hover:text-ink"
            }`}
          >
            <Icon size={15} aria-hidden />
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
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onClose}
              className={`inline-flex items-center gap-2 px-3 py-3 text-sm transition-colors ${
                active
                  ? "bg-ink text-white"
                  : "text-ink-muted hover:bg-white/60 hover:text-ink"
              }`}
            >
              <Icon size={16} aria-hidden />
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
  const [loggedIn, setLoggedIn] = useState(false);
  const onCart = pathname === "/cart" || pathname === "/checkout";
  const onLogin = pathname === "/login";
  const onProfile = pathname === "/profile";

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (!cancelled) setLoggedIn(Boolean(data.ok && data.user));
      } catch {
        if (!cancelled) setLoggedIn(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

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
            {menuOpen ? <FiX size={18} /> : <FiMenu size={18} />}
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
          {!loggedIn && (
            <Link
              href="/login"
              className={`btn inline-flex items-center gap-1.5 px-3 py-2 text-sm ${
                onLogin ? "btn-dark" : "btn-ghost"
              }`}
            >
              <FiLogIn size={14} aria-hidden />
              Login
            </Link>
          )}
          <Link
            href="/cart"
            className={`btn inline-flex items-center gap-1.5 px-3 py-2 text-sm ${
              onCart ? "btn-primary" : "btn-dark"
            }`}
          >
            <FiShoppingCart size={14} aria-hidden />
            Cart · 3
          </Link>
          {loggedIn && (
            <Link
              href="/profile"
              aria-label="Profile"
              title="Profile"
              className={`inline-flex h-10 w-10 items-center justify-center border text-sm transition-colors ${
                onProfile
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-surface text-ink hover:border-leaf hover:text-leaf"
              }`}
            >
              <FiUser size={18} aria-hidden />
            </Link>
          )}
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
