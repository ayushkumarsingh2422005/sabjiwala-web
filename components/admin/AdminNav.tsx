"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { IconType } from "react-icons";
import {
  FiBox,
  FiClipboard,
  FiGrid,
  FiLogOut,
  FiPackage,
  FiSettings,
  FiShoppingBag,
  FiUsers,
} from "react-icons/fi";
import { MdStorefront } from "react-icons/md";

const links: { href: string; label: string; icon: IconType }[] = [
  { href: "/admin", label: "Dashboard", icon: FiGrid },
  { href: "/admin/products", label: "Products", icon: FiPackage },
  { href: "/admin/inventory", label: "Inventory", icon: FiBox },
  { href: "/admin/orders", label: "Orders", icon: FiClipboard },
  { href: "/admin/partners", label: "Partners", icon: FiShoppingBag },
  { href: "/admin/admins", label: "Admins", icon: FiUsers },
  { href: "/admin/settings", label: "Settings", icon: FiSettings },
];

export function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <aside className="flex w-full flex-col border-b border-line bg-[#e8eee6] md:w-56 md:border-b-0 md:border-r">
      <div className="border-b border-line px-5 py-5">
        <Link href="/admin" className="font-display text-2xl text-ink">
          Nakai Organic
        </Link>
        <p className="mt-1 text-xs uppercase tracking-[0.12em] text-ink-muted">
          Admin
        </p>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 py-3 md:flex-col md:overflow-visible md:py-4">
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
              className={`inline-flex items-center gap-2 whitespace-nowrap px-3 py-2 text-sm transition-colors ${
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
      </nav>
      <div className="mt-auto space-y-1.5 border-t border-line p-3">
        <button
          type="button"
          onClick={logout}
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
  );
}
