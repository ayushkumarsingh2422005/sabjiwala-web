"use client";

import { useCallback, useEffect, useState } from "react";
import { PageLoader, Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import { formatInr } from "@/lib/money";

type PartnerOpt = { id: string; name: string; zone: string; active: boolean };

type OrderRow = {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  placedAt: string;
  addressLabel: string;
  canCancel: boolean;
  deliveryOtp?: string;
  partnerId: string | null;
  partner: { id: string; name: string } | null;
  customer: { name: string; phone: string; email: string } | null;
  address: { fullName: string; phone: string };
  items: { name: string; qty: number; unit: string }[];
  amounts: { total: number };
};

const filters = [
  { id: "all", label: "All" },
  { id: "needs_assign", label: "Needs assign" },
  { id: "active", label: "Active" },
  { id: "done", label: "Done" },
] as const;

export default function AdminOrdersPage() {
  const toast = useToast();
  const [filter, setFilter] = useState<(typeof filters)[number]["id"]>("all");
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [partners, setPartners] = useState<PartnerOpt[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [assignMap, setAssignMap] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    try {
      const [ordersRes, partnersRes] = await Promise.all([
        fetch(`/api/admin/orders?filter=${filter}`),
        fetch("/api/admin/partners"),
      ]);
      const ordersData = await ordersRes.json();
      const partnersData = await partnersRes.json();
      if (!ordersData.ok) throw new Error(ordersData.message || "Failed");
      if (!partnersData.ok) throw new Error(partnersData.message || "Failed");
      setOrders(ordersData.orders);
      setPartners(partnersData.partners.filter((p: PartnerOpt) => p.active));
      const next: Record<string, string> = {};
      for (const o of ordersData.orders as OrderRow[]) {
        next[o.id] = o.partnerId || "";
      }
      setAssignMap(next);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [filter, toast]);

  useEffect(() => {
    setLoading(true);
    void load();
  }, [load]);

  async function assign(orderId: string) {
    const partnerId = assignMap[orderId];
    if (!partnerId) {
      toast.warning("Select a partner first");
      return;
    }
    setBusyId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "assign", partnerId }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Assign failed");
      toast.success("Partner assigned");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Assign failed");
    } finally {
      setBusyId(null);
    }
  }

  async function cancel(orderId: string) {
    const reason = window.prompt("Cancel reason (optional)");
    if (reason === null) return;
    setBusyId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "cancel",
          reason: reason.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Cancel failed");
      toast.success("Order cancelled");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cancel failed");
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <PageLoader label="Loading orders" />;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl text-ink">Orders</h1>
        <div className="flex flex-wrap gap-1.5">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`border px-2.5 py-1 text-xs transition-colors ${
                filter === f.id
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-white text-ink-muted hover:border-ink hover:text-ink"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {orders.length === 0 ? (
        <p className="mt-6 text-sm text-ink-muted">No orders in this view.</p>
      ) : (
        <div className="mt-5 space-y-2">
          {orders.map((order) => {
            const busy = busyId === order.id;
            const name =
              order.customer?.name || order.address.fullName || "Customer";
            const phone =
              order.customer?.phone || order.address.phone || "";
            const canAssign = ["Confirmed", "Paid", "Assigned"].includes(
              order.status,
            );

            return (
              <article
                key={order.id}
                className="border border-line bg-white px-3 py-3 sm:px-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-ink">{order.orderNumber}</p>
                      <span className="status-pill">{order.status}</span>
                      {order.deliveryOtp ? (
                        <span className="text-xs tracking-wide text-leaf">
                          OTP {order.deliveryOtp}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {name}
                      {phone ? ` · ${phone}` : ""}
                      {" · "}
                      {order.placedAt}
                      {" · "}
                      {order.paymentMethod === "cod"
                        ? "COD"
                        : `Online · ${order.paymentStatus}`}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-ink-muted">
                      {order.addressLabel}
                      {order.partner ? ` · Partner: ${order.partner.name}` : ""}
                    </p>
                    <p className="mt-1.5 text-sm text-ink-muted">
                      {order.items
                        .map((item) => `${item.name} × ${item.qty}`)
                        .join(" · ")}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold">
                    {formatInr(order.amounts.total)}
                  </p>
                </div>

                {(canAssign || order.canCancel) && (
                  <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-line pt-2">
                    {canAssign && (
                      <>
                        <select
                          className="input-field max-w-[12rem] !py-1.5 text-xs"
                          value={assignMap[order.id] || ""}
                          onChange={(e) =>
                            setAssignMap((m) => ({
                              ...m,
                              [order.id]: e.target.value,
                            }))
                          }
                        >
                          <option value="">Assign partner…</option>
                          {partners.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                              {p.zone ? ` · ${p.zone}` : ""}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="btn btn-primary inline-flex items-center gap-1.5 !px-2.5 !py-1.5 text-xs"
                          disabled={busy}
                          onClick={() => void assign(order.id)}
                        >
                          {busy ? (
                            <Spinner
                              size="sm"
                              className="border-white/30 border-t-white"
                            />
                          ) : (
                            "Assign"
                          )}
                        </button>
                      </>
                    )}
                    {order.canCancel && (
                      <button
                        type="button"
                        className="text-xs text-ink-muted underline hover:text-ink"
                        disabled={busy}
                        onClick={() => void cancel(order.id)}
                      >
                        Cancel / refund
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
