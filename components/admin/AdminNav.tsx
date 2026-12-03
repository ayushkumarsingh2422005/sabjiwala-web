import Link from "next/link";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/inventory", label: "Inventory" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/partners", label: "Partners" },
  { href: "/admin/settings", label: "Settings" },
];

export function AdminNav() {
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
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="whitespace-nowrap px-3 py-2 text-sm text-ink-muted transition-colors hover:bg-white/70 hover:text-ink"
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <div className="mt-auto hidden space-y-2 border-t border-line p-4 md:block">
        <Link href="/admin/login" className="block text-xs text-ink-muted hover:text-ink">
          Admin login
        </Link>
        <Link href="/" className="block text-xs text-ink-muted hover:text-ink">
          ← Storefront
        </Link>
      </div>
    </aside>
  );
}
