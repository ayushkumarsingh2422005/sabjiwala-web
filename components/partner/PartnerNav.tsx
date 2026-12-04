"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiLogOut, FiUser } from "react-icons/fi";
import { MdStorefront } from "react-icons/md";
import { BrandLogo } from "@/components/BrandLogo";

export function PartnerNav({ displayName }: { displayName?: string }) {
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/partner/login");
    router.refresh();
  }

  return (
    <header className="border-b border-line bg-[#e6ebe4]">
      <div className="flex min-h-14 w-full flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2">
          <BrandLogo
            href="/partner"
            height={30}
            wordmarkClassName="hidden font-display text-lg text-ink sm:inline sm:text-xl"
          />
          <span className="hidden text-xs uppercase tracking-[0.12em] text-ink-muted sm:inline">
            Partner
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 text-sm sm:gap-3">
          {displayName ? (
            <span className="hidden max-w-[8rem] items-center gap-1.5 truncate text-ink-muted md:inline-flex">
              <FiUser size={14} aria-hidden />
              {displayName}
            </span>
          ) : null}
          <button
            type="button"
            onClick={() => void logout()}
            className="btn-logout inline-flex items-center gap-1.5 px-2.5 py-1.5"
            aria-label="Log out"
          >
            <FiLogOut size={14} aria-hidden />
            <span className="hidden sm:inline">Log out</span>
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 border border-leaf px-2.5 py-1.5 text-sm font-medium text-leaf hover:bg-leaf hover:text-white"
            aria-label="Storefront"
          >
            <MdStorefront size={15} aria-hidden />
            <span className="hidden sm:inline">Storefront</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
