"use client";

import { useState } from "react";
import { AddToCartButton } from "@/components/store/AddToCartButton";

export function AddToCartSection({
  productId,
  maxStock,
}: {
  productId: string;
  maxStock: number;
}) {
  const [qty, setQty] = useState(1);
  const out = maxStock < 1;

  return (
    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      <div className="flex w-fit border border-line bg-surface">
        <button
          type="button"
          className="px-4 py-3 text-lg disabled:opacity-40"
          disabled={out || qty <= 1}
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          aria-label="Decrease quantity"
        >
          −
        </button>
        <span className="flex w-10 items-center justify-center border-x border-line">
          {qty}
        </span>
        <button
          type="button"
          className="px-4 py-3 text-lg disabled:opacity-40"
          disabled={out || qty >= maxStock}
          onClick={() => setQty((q) => Math.min(maxStock, q + 1))}
          aria-label="Increase quantity"
        >
          +
        </button>
      </div>
      <AddToCartButton
        productId={productId}
        qty={qty}
        label={out ? "Out of stock" : "Add to cart"}
        disabled={out}
        className="btn btn-primary w-full sm:w-auto"
      />
    </div>
  );
}
