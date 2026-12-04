"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiLogOut, FiUser } from "react-icons/fi";
import { MdStorefront } from "react-icons/md";

export function PartnerNav({ displayName }: { displayName?: string }) {
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/partner/login");
    router.refresh();
  }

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
        <div className="flex items-center gap-3 text-sm">
          {displayName && (
            <span className="hidden items-center gap-1.5 text-ink-muted sm:inline-flex">
              <FiUser size={14} aria-hidden />
              {displayName}
            </span>
          )}
          <button
            type="button"
            onClick={logout}
            className="btn-logout inline-flex items-center gap-1.5"
          >
            <FiLogOut size={14} aria-hidden />
            Log out
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 border border-leaf px-3 py-1.5 text-sm font-medium text-leaf hover:bg-leaf hover:text-white"
          >
            <MdStorefront size={15} aria-hidden />
            Storefront
          </Link>
        </div>
      </div>
    </header>
  );
}
