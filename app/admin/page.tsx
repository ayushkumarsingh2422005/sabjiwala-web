"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { PageLoader } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import { formatInr } from "@/lib/money";

type Dash = {
  stats: {
    ordersToday: number;
    needsAssign: number;
    activePartners: number;
    lowStock: number;
  };
  recentOrders: {
    id: string;
    orderNumber: string;
    status: string;
    customer: { name: string } | null;
    address: { fullName: string };
    amounts: { total: number };
  }[];
  lowStock: { id: string; name: string; stock: number }[];
  telegramPreview: string;
};

export default function AdminDashboard() {
  const toast = useToast();
  const [data, setData] = useState<Dash | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/dashboard");
      const json = await res.json();
      if (!json.ok) throw new Error(json.message || "Failed");
      setData(json);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading || !data) return <PageLoader label="Loading dashboard" />;

  const stats = [
    { label: "Orders today", value: String(data.stats.ordersToday) },
    { label: "Pending assign", value: String(data.stats.needsAssign) },
    { label: "Active partners", value: String(data.stats.activePartners) },
    { label: "Low stock SKUs", value: String(data.stats.lowStock) },
  ];

  return (
    <div>
      <h1 className="font-display text-2xl text-ink sm:text-3xl md:text-4xl">
        Dashboard
      </h1>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="border border-line bg-white p-5">
            <p className="text-xs uppercase tracking-[0.12em] text-ink-muted">
              {stat.label}
            </p>
            <p className="mt-3 font-display text-3xl sm:text-4xl">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-8 xl:grid-cols-2">
        <section>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl">Recent orders</h2>
            <Link
              href="/admin/orders"
              className="text-sm text-leaf hover:underline"
            >
              View all
            </Link>
          </div>
          {data.recentOrders.length === 0 ? (
            <p className="mt-4 text-sm text-ink-muted">No orders yet.</p>
          ) : (
            <div className="mt-4 overflow-x-auto border border-line">
              <table className="table-grid min-w-[480px] bg-white">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Status</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <p className="font-medium">{order.orderNumber}</p>
                        <p className="text-xs text-ink-muted">
                          {order.customer?.name || order.address.fullName}
                        </p>
                      </td>
                      <td>
                        <span className="status-pill">{order.status}</span>
                      </td>
                      <td>{formatInr(order.amounts.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl">Low stock</h2>
            <Link
              href="/admin/inventory"
              className="text-sm text-leaf hover:underline"
            >
              Inventory
            </Link>
          </div>
          {data.lowStock.length === 0 ? (
            <p className="mt-4 text-sm text-ink-muted">All SKUs healthy.</p>
          ) : (
            <ul className="mt-4 divide-y divide-line border border-line bg-white">
              {data.lowStock.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between px-4 py-3 text-sm"
                >
                  <span>{p.name}</span>
                  <span className="text-danger">{p.stock} left</span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6 border border-line bg-[#1f2a22] p-5 text-[#e8f0e6]">
            <p className="text-xs uppercase tracking-[0.14em] text-[#9bb59f]">
              Telegram
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              {data.telegramPreview}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
