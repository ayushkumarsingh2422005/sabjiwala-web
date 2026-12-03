import Link from "next/link";

export function PartnerNav() {
  return (
    <header className="border-b border-line bg-[#e6ebe4]">
      <div className="flex h-14 w-full items-center justify-between px-4 sm:px-6 lg:px-8">
        <div>
          <Link href="/partner" className="font-display text-xl text-ink">
            Nakai Organic
          </Link>
          <span className="ml-2 text-xs uppercase tracking-[0.12em] text-ink-muted">
            Partner
          </span>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="hidden text-ink-muted sm:inline">Vikram Singh</span>
          <Link href="/" className="text-ink-muted hover:text-ink">
            Exit
          </Link>
        </div>
      </div>
    </header>
  );
}
