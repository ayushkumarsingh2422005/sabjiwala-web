"use client";

import type { ProductType } from "@/lib/catalog";

export type TypeFilterValue = "all" | ProductType;

const options: { value: TypeFilterValue; label: string }[] = [
  { value: "all", label: "All" },
  { value: "vegetable", label: "Vegetables" },
  { value: "seed", label: "Seeds" },
];

export function TypeFilter({
  value,
  onChange,
}: {
  value: TypeFilterValue;
  onChange: (value: TypeFilterValue) => void;
}) {
  return (
    <div className="flex border border-line">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`px-2 py-1.5 text-xs transition-colors sm:px-3 sm:py-2 sm:text-sm ${
            value === opt.value
              ? "bg-ink text-white"
              : "bg-white text-ink-muted hover:bg-surface hover:text-ink"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
