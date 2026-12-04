"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import type { IconType } from "react-icons";
import {
  FiClipboard,
  FiHome,
  FiInfo,
  FiLogIn,
  FiLogOut,
  FiMenu,
  FiShoppingBag,
  FiShoppingCart,
  FiUser,
  FiX,
} from "react-icons/fi";
import { LuCarrot, LuSprout } from "react-icons/lu";
import { BrandLogo } from "@/components/BrandLogo";
import { useCart } from "@/components/store/CartProvider";
import { useToast } from "@/components/ui/Toast";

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
    <nav className="hidden items-center gap-1 text-sm lg:flex">
      {links.map((link) => {
        const active = link.match(pathname, type);
        const Icon = link.icon;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 transition-colors ${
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
    <div className="border-t border-line bg-[#e8efe6] lg:hidden">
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

function ProfileMenuPanel({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const { itemCount } = useCart();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function logout() {
    onClose();
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Logged out");
    router.push("/");
    router.refresh();
  }

  const items: {
    href?: string;
    label: string;
    icon: IconType;
    onClick?: () => void;
    danger?: boolean;
  }[] = [
    { href: "/profile", label: "My profile", icon: FiUser },
    { href: "/orders", label: "My orders", icon: FiClipboard },
    {
      href: "/cart",
      label: itemCount > 0 ? `Cart · ${itemCount}` : "Cart",
      icon: FiShoppingCart,
    },
    { href: "/shop", label: "Continue shopping", icon: FiShoppingBag },
    {
      label: "Log out",
      icon: FiLogOut,
      onClick: () => void logout(),
      danger: true,
    },
  ];

  return (
    <div
      role="menu"
      className="absolute right-0 top-[calc(100%+6px)] z-50 w-52 border border-line bg-white py-1 shadow-lg"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const className = `flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm transition-colors ${
          item.danger
            ? "text-[#a33b2c] hover:bg-[#fdf2f0]"
            : "text-ink hover:bg-[#eef3ec]"
        }`;
        if (item.href) {
          return (
            <Link
              key={item.label}
              href={item.href}
              role="menuitem"
              className={className}
              onClick={onClose}
            >
              <Icon size={15} aria-hidden />
              {item.label}
            </Link>
          );
        }
        return (
          <button
            key={item.label}
            type="button"
            role="menuitem"
            className={className}
            onClick={item.onClick}
          >
            <Icon size={15} aria-hidden />
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

function HeaderInner() {
  const pathname = usePathname();
  const { itemCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const onCart = pathname === "/cart" || pathname === "/checkout";
  const onLogin = pathname === "/login";
  const onProfile = pathname === "/profile";

  useEffect(() => {
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!profileOpen) return;
    function onDoc(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [profileOpen]);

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
      <div className="flex h-14 w-full items-center justify-between gap-2 px-3 sm:h-16 sm:gap-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-line bg-surface text-ink sm:h-10 sm:w-10 lg:hidden"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <FiX size={18} /> : <FiMenu size={18} />}
          </button>
          <BrandLogo
            href="/"
            height={32}
            priority
            className="min-w-0"
            wordmarkClassName="hidden font-display text-xl tracking-tight text-ink sm:inline sm:text-2xl"
          />
        </div>

        <DesktopNav />

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {!loggedIn && (
            <Link
              href="/login"
              className={`btn inline-flex items-center gap-1.5 px-2.5 py-2 text-sm sm:px-3 ${
                onLogin ? "btn-dark" : "btn-ghost"
              }`}
              aria-label="Login"
            >
              <FiLogIn size={14} aria-hidden />
              <span className="hidden sm:inline">Login</span>
            </Link>
          )}
          <Link
            href="/cart"
            className={`btn inline-flex items-center gap-1.5 px-2.5 py-2 text-sm sm:px-3 ${
              onCart ? "btn-primary" : "btn-dark"
            }`}
            aria-label={itemCount > 0 ? `Cart, ${itemCount} items` : "Cart"}
          >
            <FiShoppingCart size={14} aria-hidden />
            <span className="hidden sm:inline">
              Cart{itemCount > 0 ? ` · ${itemCount}` : ""}
            </span>
            {itemCount > 0 ? (
              <span className="sm:hidden text-xs">{itemCount}</span>
            ) : null}
          </Link>
          {loggedIn && (
            <div className="relative" ref={wrapRef}>
              <button
                type="button"
                aria-label="Account menu"
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                onClick={() => setProfileOpen((v) => !v)}
                className={`inline-flex h-9 w-9 items-center justify-center border text-sm transition-colors sm:h-10 sm:w-10 ${
                  profileOpen || onProfile
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-surface text-ink hover:border-leaf hover:text-leaf"
                }`}
              >
                <FiUser size={18} aria-hidden />
              </button>
              {profileOpen && (
                <ProfileMenuPanel onClose={() => setProfileOpen(false)} />
              )}
            </div>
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
