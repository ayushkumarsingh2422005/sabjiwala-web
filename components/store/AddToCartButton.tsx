"use client";

import { useState } from "react";
import { Spinner } from "@/components/ui/Spinner";
import { useCart } from "@/components/store/CartProvider";

export function AddToCartButton({
  productId,
  qty = 1,
  label = "Add",
  className = "btn btn-primary px-3 py-2 text-xs sm:text-sm",
  disabled = false,
}: {
  productId: string;
  qty?: number;
  label?: string;
  className?: string;
  disabled?: boolean;
}) {
  const { addItem, loading } = useCart();
  const [busy, setBusy] = useState(false);

  return (
    <button
      type="button"
      disabled={disabled || busy || loading}
      className={className}
      onClick={async (e) => {
        e.preventDefault();
        e.stopPropagation();
        setBusy(true);
        await addItem(productId, qty);
        setBusy(false);
      }}
    >
      {busy ? (
        <Spinner size="sm" className="border-white/30 border-t-white" />
      ) : (
        label
      )}
    </button>
  );
}
