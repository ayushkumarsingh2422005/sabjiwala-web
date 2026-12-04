"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { FiChevronDown, FiFilter } from "react-icons/fi";

export function ShopFiltersShell({
  children,
  activeCount = 0,
}: {
  children: React.ReactNode;
  activeCount?: number;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const qs = searchParams.toString();

  useEffect(() => {
    setOpen(false);
  }, [pathname, qs]);

  return (
    <div className="w-full shrink-0 border-b border-line bg-[#e8efe6] lg:flex lg:h-full lg:w-64 lg:flex-col lg:border-b-0 lg:border-r xl:w-72">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-sm sm:px-6 lg:hidden"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="inline-flex items-center gap-2 font-medium text-ink">
          <FiFilter size={15} aria-hidden />
          Filters
          {activeCount > 0 ? (
            <span className="bg-ink px-1.5 py-0.5 text-xs text-white">
              {activeCount}
            </span>
          ) : null}
        </span>
        <FiChevronDown
          size={16}
          className={`text-ink-muted transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      <div
        className={`overlay-scroll px-4 pb-5 sm:px-6 lg:block lg:h-full lg:max-h-none lg:flex-1 lg:px-5 lg:py-5 ${
          open ? "block max-h-[55vh]" : "hidden"
        }`}
      >
        <p className="mb-5 hidden text-xs uppercase tracking-[0.14em] text-ink-muted lg:block">
          Filters
        </p>
        {children}
      </div>
    </div>
  );
}
