"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { FiChevronRight } from "react-icons/fi";
import { PageLoader } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import { formatInr } from "@/lib/money";

type OrderRow = {
  id: string;
  orderNumber: string;
  placedAt: string;
  status: string;
  paymentMethod: string;
  items: { name: string; qty: number; unit: string }[];
  amounts: { total: number };
};

export default function OrdersPage() {
  const toast = useToast();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [unauthorized, setUnauthorized] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/orders");
      const data = await res.json();
      if (res.status === 401) {
        setUnauthorized(true);
        return;
      }
      if (!data.ok) {
        toast.error(data.message || "Could not load orders");
        return;
      }
      setOrders(data.orders || []);
    } catch {
      toast.error("Could not load orders");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <PageLoader label="Loading orders" />;

  if (unauthorized) {
    return (
      <div className="w-full px-4 py-8 sm:px-6 lg:px-8">
        <p className="text-sm text-ink-muted">Log in to track deliveries.</p>
        <Link href="/login?next=/orders" className="btn btn-primary mt-6">
          Log in
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full px-4 py-8 sm:px-6 lg:px-8">
      {orders.length === 0 ? (
        <div className="border border-line bg-surface p-5">
          <p className="text-sm text-ink-muted">No orders yet.</p>
          <Link href="/shop" className="btn btn-primary mt-4">
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="flex items-start gap-3 border border-line bg-surface px-4 py-3 transition-colors hover:bg-[#eef3ec]"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-ink">{order.orderNumber}</p>
                    <span className="status-pill">{order.status}</span>
                  </div>
                  <p className="text-sm font-semibold">
                    {formatInr(order.amounts.total)}
                  </p>
                </div>
                <p className="mt-1 text-xs text-ink-muted">
                  {order.placedAt}
                  {" · "}
                  {order.paymentMethod === "cod" ? "COD" : "Online"}
                </p>
                <ul className="mt-2 space-y-0.5 text-sm text-ink-muted">
                  {order.items.map((item) => (
                    <li key={`${order.id}-${item.name}`}>
                      {item.name}
                      <span className="text-ink-muted/80">
                        {" "}
                        · {item.qty} {item.unit}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <FiChevronRight
                size={16}
                className="mt-1 shrink-0 text-ink-muted"
                aria-hidden
              />
            </Link>
          ))}
        </div>
      )}

      <Link href="/shop" className="btn btn-ghost mt-6 text-sm">
        Shop again
      </Link>
    </div>
  );
}
