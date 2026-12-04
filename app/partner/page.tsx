"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { PageLoader, Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import { formatInr } from "@/lib/money";

type OrderRow = {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  addressLabel: string;
  address: { fullName: string; phone: string };
  items: { name: string; qty: number; unit: string }[];
  amounts: { total: number };
  nextStatuses: string[];
  requiresDeliveryOtp?: boolean;
};

export default function PartnerHomePage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [stats, setStats] = useState({ assigned: 0, inTransit: 0, done: 0 });
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/partner/orders");
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Failed");
      setOrders(data.orders);
      setStats(data.stats);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  async function setStatus(
    orderId: string,
    status: string,
    requiresOtp?: boolean,
  ) {
    setBusyId(orderId);
    try {
      let notes: string | undefined;
      let deliveryOtp: string | undefined;
      if (status === "Failed") {
        const reason = window.prompt("Failure reason");
        if (!reason?.trim()) {
          toast.warning("Failure reason required");
          return;
        }
        notes = reason.trim();
      }
      if (status === "Delivered" && requiresOtp) {
        const code = window.prompt("Enter customer delivery OTP");
        if (code === null) return;
        if (!code.trim()) {
          toast.warning("Delivery OTP is required");
          return;
        }
        deliveryOtp = code.trim();
      }
      const res = await fetch(`/api/partner/orders/${orderId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status, notes, deliveryOtp }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Update failed");
      toast.success(`Marked ${status}`);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <PageLoader label="Loading runs" />;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl text-ink sm:text-3xl">
          Today&apos;s runs
        </h1>
        <div className="flex gap-2 text-center text-xs">
          {[
            { label: "Assigned", value: stats.assigned },
            { label: "In transit", value: stats.inTransit },
            { label: "Done", value: stats.done },
          ].map((s) => (
            <div
              key={s.label}
              className="min-w-[4.5rem] border border-line bg-white px-2.5 py-1.5"
            >
              <p className="font-display text-lg leading-none">{s.value}</p>
              <p className="mt-0.5 uppercase tracking-[0.08em] text-ink-muted">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {orders.length === 0 ? (
        <p className="mt-6 text-sm text-ink-muted">
          No assigned orders yet. Admin will assign deliveries to you.
        </p>
      ) : (
        <div className="mt-5 space-y-2">
          {orders.map((order) => {
            const busy = busyId === order.id;
            return (
              <article
                key={order.id}
                className="border border-line bg-white px-3 py-3 sm:px-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-ink">{order.orderNumber}</p>
                      <span className="status-pill">{order.status}</span>
                    </div>
                    <p className="mt-0.5 text-sm">
                      {order.address.fullName}
                      {order.address.phone ? (
                        <>
                          {" · "}
                          <a
                            href={`tel:${order.address.phone.replace(/\s/g, "")}`}
                            className="text-leaf hover:underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {order.address.phone}
                          </a>
                        </>
                      ) : null}
                    </p>
                    <p className="truncate text-xs text-ink-muted">
                      {order.addressLabel}
                    </p>
                    <p className="mt-1.5 break-words text-sm text-ink-muted">
                      {order.items
                        .map((item) => `${item.name} · ${item.qty} ${item.unit}`)
                        .join(" · ")}
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                      {formatInr(order.amounts.total)}
                      {order.paymentMethod === "cod"
                        ? " · Collect COD"
                        : " · Paid"}
                    </p>
                    <Link
                      href={`/partner/orders/${order.id}`}
                      className="mt-1.5 inline-block text-xs text-leaf hover:underline"
                    >
                      Open detail →
                    </Link>
                  </div>

                  <div className="flex shrink-0 flex-row flex-wrap gap-1.5 sm:w-40 sm:flex-col">
                    <span className="border border-ink bg-ink px-2.5 py-1.5 text-center text-xs text-white">
                      {order.status}
                    </span>
                    {(order.nextStatuses || []).map((status) => (
                      <button
                        key={status}
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          void setStatus(
                            order.id,
                            status,
                            order.requiresDeliveryOtp,
                          )
                        }
                        className="border border-line bg-surface px-2.5 py-1.5 text-xs text-ink-muted transition-colors hover:border-ink hover:text-ink disabled:opacity-50"
                      >
                        {busy ? <Spinner size="sm" /> : status}
                      </button>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
