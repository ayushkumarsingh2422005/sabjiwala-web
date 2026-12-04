"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { IconType } from "react-icons";
import {
  FiBox,
  FiClipboard,
  FiGrid,
  FiLogOut,
  FiMenu,
  FiPackage,
  FiSettings,
  FiShoppingBag,
  FiUser,
  FiUsers,
  FiX,
} from "react-icons/fi";
import { MdStorefront } from "react-icons/md";
import { BrandLogo } from "@/components/BrandLogo";

const links: { href: string; label: string; icon: IconType }[] = [
  { href: "/admin", label: "Dashboard", icon: FiGrid },
  { href: "/admin/products", label: "Products", icon: FiPackage },
  { href: "/admin/inventory", label: "Inventory", icon: FiBox },
  { href: "/admin/orders", label: "Orders", icon: FiClipboard },
  { href: "/admin/customers", label: "Customers", icon: FiUser },
  { href: "/admin/partners", label: "Partners", icon: FiShoppingBag },
  { href: "/admin/admins", label: "Admins", icon: FiUsers },
  { href: "/admin/settings", label: "Settings", icon: FiSettings },
];

function NavLinks({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <>
      {links.map((link) => {
        const active =
          link.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(link.href);
        const Icon = link.icon;
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            className={`inline-flex items-center gap-2 whitespace-nowrap px-3 py-2.5 text-sm transition-colors ${
              active
                ? "bg-ink text-white"
                : "text-ink-muted hover:bg-white/70 hover:text-ink"
            }`}
          >
            <Icon size={16} aria-hidden />
            {link.label}
          </Link>
        );
      })}
    </>
  );
}

export function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <>
      <div className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-line bg-[#e8eee6] px-3 md:hidden">
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center border border-line bg-white text-ink"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <FiX size={18} /> : <FiMenu size={18} />}
        </button>
        <BrandLogo
          href="/admin"
          height={28}
          showWordmark={false}
          label="Nakai Admin"
        />
        <button
          type="button"
          onClick={() => void logout()}
          className="inline-flex h-10 w-10 items-center justify-center border border-[#e8c4bd] bg-[#fdf2f0] text-[#a33b2c]"
          aria-label="Log out"
        >
          <FiLogOut size={16} />
        </button>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-ink/40"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-[min(18rem,85vw)] flex-col border-r border-line bg-[#e8eee6] shadow-lg">
            <div className="flex items-center justify-between border-b border-line px-4 py-4">
              <div>
                <BrandLogo
                  href="/admin"
                  height={34}
                  wordmarkClassName="font-display text-lg text-ink"
                />
                <p className="mt-1 text-xs uppercase tracking-[0.12em] text-ink-muted">
                  Admin
                </p>
              </div>
              <button
                type="button"
                className="inline-flex h-9 w-9 items-center justify-center text-ink-muted"
                aria-label="Close"
                onClick={() => setOpen(false)}
              >
                <FiX size={18} />
              </button>
            </div>
            <nav className="overlay-scroll flex flex-1 flex-col gap-0.5 p-3">
              <NavLinks pathname={pathname} onNavigate={() => setOpen(false)} />
            </nav>
            <div className="space-y-1.5 border-t border-line p-3">
              <button
                type="button"
                onClick={() => void logout()}
                className="btn-logout inline-flex w-full items-center justify-center gap-1.5"
              >
                <FiLogOut size={14} aria-hidden />
                Log out
              </button>
              <Link
                href="/"
                className="inline-flex w-full items-center justify-center gap-1.5 border border-leaf px-2.5 py-1.5 text-xs font-medium text-leaf hover:bg-leaf hover:text-white"
              >
                <MdStorefront size={15} aria-hidden />
                Storefront
              </Link>
            </div>
          </aside>
        </div>
      ) : null}

      <aside className="hidden w-56 shrink-0 flex-col border-r border-line bg-[#e8eee6] md:flex">
        <div className="border-b border-line px-5 py-5">
          <BrandLogo
            href="/admin"
            height={44}
            className="flex-col items-start gap-1.5"
            wordmarkClassName="font-display text-lg text-ink"
          />
          <p className="mt-1.5 text-xs uppercase tracking-[0.12em] text-ink-muted">
            Admin
          </p>
        </div>
        <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-4">
          <NavLinks pathname={pathname} />
        </nav>
        <div className="mt-auto space-y-1.5 border-t border-line p-3">
          <button
            type="button"
            onClick={() => void logout()}
            className="btn-logout inline-flex w-full items-center justify-center gap-1.5"
          >
            <FiLogOut size={14} aria-hidden />
            Log out
          </button>
          <Link
            href="/"
            className="inline-flex w-full items-center justify-center gap-1.5 border border-leaf px-2.5 py-1 text-xs font-medium text-leaf hover:bg-leaf hover:text-white"
          >
            <MdStorefront size={15} aria-hidden />
            Storefront
          </Link>
        </div>
      </aside>
    </>
  );
}
