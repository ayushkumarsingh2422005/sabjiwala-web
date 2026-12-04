"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import { useToast } from "@/components/ui/Toast";

export type CartSummary = {
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  codFee: number;
  minOrder: number;
  meetsMinOrder: boolean;
};

type CartApi = {
  itemCount: number;
  loading: boolean;
  refresh: () => Promise<void>;
  addItem: (productId: string, qty?: number) => Promise<boolean>;
  setQty: (productId: string, qty: number) => Promise<boolean>;
};

const CartContext = createContext<CartApi | null>(null);

const emptySummary: CartSummary = {
  itemCount: 0,
  subtotal: 0,
  deliveryFee: 30,
  codFee: 20,
  minOrder: 99,
  meetsMinOrder: false,
};

export function CartProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const toast = useToast();
  const [itemCount, setItemCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/cart");
      const data = await res.json();
      if (res.status === 401) {
        setItemCount(0);
        return;
      }
      if (data.ok && data.cart) {
        setItemCount(data.cart.itemCount || 0);
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [pathname, refresh]);

  const addItem = useCallback(
    async (productId: string, qty = 1) => {
      setLoading(true);
      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ productId, qty }),
        });
        const data = await res.json();
        if (res.status === 401) {
          toast.info("Please log in to add items");
          window.location.href = `/login?next=${encodeURIComponent(pathname || "/shop")}`;
          return false;
        }
        if (!data.ok) {
          toast.error(data.message || "Could not add to cart");
          return false;
        }
        setItemCount(data.cart?.itemCount || 0);
        toast.success("Added to cart");
        return true;
      } catch {
        toast.error("Could not add to cart");
        return false;
      } finally {
        setLoading(false);
      }
    },
    [pathname, toast],
  );

  const setQty = useCallback(
    async (productId: string, qty: number) => {
      setLoading(true);
      try {
        const res = await fetch("/api/cart", {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ productId, qty }),
        });
        const data = await res.json();
        if (!data.ok) {
          toast.error(data.message || "Could not update cart");
          return false;
        }
        setItemCount(data.cart?.itemCount || 0);
        return true;
      } catch {
        toast.error("Could not update cart");
        return false;
      } finally {
        setLoading(false);
      }
    },
    [toast],
  );

  const api = useMemo<CartApi>(
    () => ({ itemCount, loading, refresh, addItem, setQty }),
    [itemCount, loading, refresh, addItem, setQty],
  );

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

export { emptySummary };
