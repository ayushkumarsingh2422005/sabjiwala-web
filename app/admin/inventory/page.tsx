"use client";

import { useCallback, useEffect, useState } from "react";
import {
  TypeFilter,
  type TypeFilterValue,
} from "@/components/admin/TypeFilter";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import type { CatalogProduct } from "@/lib/catalog";

const LOW_STOCK = 50;

export default function AdminInventoryPage() {
  const toast = useToast();
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [filter, setFilter] = useState<TypeFilterValue>("all");
  const [loading, setLoading] = useState(true);
  const [drafts, setDrafts] = useState<Record<string, number>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/products?all=1");
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Failed to load");
      setProducts(data.products);
      const next: Record<string, number> = {};
      for (const p of data.products as CatalogProduct[]) {
        next[p.id] = p.stock;
      }
      setDrafts(next);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  async function saveStock(id: string) {
    setSavingId(id);
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ stock: drafts[id] ?? 0 }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Failed");
      toast.success("Stock updated");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setSavingId(null);
    }
  }

  function bump(id: string, delta: number) {
    setDrafts((d) => ({
      ...d,
      [id]: Math.max(0, (d[id] ?? 0) + delta),
    }));
  }

  const visible =
    filter === "all"
      ? products
      : products.filter((p) => p.type === filter);

  if (loading) {
    return (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-2xl text-ink sm:text-3xl md:text-4xl">Inventory</h1>
          <TypeFilter value={filter} onChange={setFilter} />
        </div>
        <div className="mt-8">
          <TableSkeleton rows={6} cols={3} />
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl text-ink sm:text-3xl md:text-4xl">Inventory</h1>
        <TypeFilter value={filter} onChange={setFilter} />
      </div>

      <div className="mt-8 space-y-3">
        {visible.length === 0 ? (
          <p className="text-ink-muted">
            {products.length === 0
              ? "No products yet."
              : "No products in this filter."}
          </p>
        ) : (
          visible.map((product) => {
            const stock = drafts[product.id] ?? product.stock;
            const low = stock < LOW_STOCK;
            return (
              <div
                key={product.id}
                className="flex flex-col gap-4 border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium">{product.name}</p>
                  <p className="text-xs text-ink-muted capitalize">
                    {product.type} · {product.unit}
                    {!product.active ? " · hidden" : ""}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {low && <span className="status-pill text-danger">Low</span>}
                  <div className="flex border border-line">
                    <button
                      type="button"
                      className="px-3 py-2 text-sm"
                      onClick={() => bump(product.id, -1)}
                    >
                      −
                    </button>
                    <span className="min-w-14 border-x border-line px-3 py-2 text-center text-sm font-semibold">
                      {stock}
                    </span>
                    <button
                      type="button"
                      className="px-3 py-2 text-sm"
                      onClick={() => bump(product.id, 1)}
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost inline-flex items-center gap-1.5 px-3 py-2 text-sm"
                    disabled={savingId === product.id}
                    onClick={() => saveStock(product.id)}
                  >
                    {savingId === product.id && <Spinner size="sm" />}
                    Save
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
