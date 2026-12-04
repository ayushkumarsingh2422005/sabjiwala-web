"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { PageLoader, Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import { formatInr } from "@/lib/money";

type TimelineStep = {
  status: string;
  state: "done" | "current" | "upcoming" | "skipped";
  at: string;
  note: string;
};

type OrderDetail = {
  id: string;
  orderNumber: string;
  placedAt: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  canCancel: boolean;
  deliveryOtp?: string;
  notes?: string;
  addressLabel: string;
  address: {
    fullName: string;
    phone: string;
    line1: string;
    landmark?: string;
    city: string;
    pincode: string;
  };
  partner: { name: string; phone?: string } | null;
  items: { name: string; qty: number; unit: string; price: number }[];
  amounts: {
    items: number;
    delivery: number;
    codFee: number;
    total: number;
  };
  timeline?: {
    current: string;
    steps: TimelineStep[];
    events: { status: string; at: string; note: string }[];
  };
};

function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [showTrack, setShowTrack] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/orders/${params.id}`);
      const data = await res.json();
      if (res.status === 401) {
        router.replace(`/login?next=/orders/${params.id}`);
        return;
      }
      if (res.status === 404 || !data.ok) {
        toast.error(data.message || "Order not found");
        router.replace("/orders");
        return;
      }
      setOrder(data.order);
    } catch {
      toast.error("Could not load order");
    } finally {
      setLoading(false);
    }
  }, [params.id, router, toast]);

  useEffect(() => {
    void load();
  }, [load]);

  async function cancelOrder() {
    if (!order) return;
    const reason = window.prompt("Optional cancel reason");
    if (reason === null) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/orders/${order.id}/cancel`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ reason: reason.trim() || undefined }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Cancel failed");
      toast.success("Order cancelled");
      setOrder(data.order);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cancel failed");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <PageLoader label="Loading order" />;
  if (!order) return null;

  const showOtp =
    Boolean(order.deliveryOtp) &&
    !["Delivered", "Cancelled", "Failed"].includes(order.status);

  const steps = order.timeline?.steps || [];

  return (
    <div className="w-full px-3 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Link href="/orders" className="text-sm text-ink-muted hover:text-ink">
        ← All orders
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="break-all font-display text-2xl text-ink sm:text-3xl">
            {order.orderNumber}
          </p>
          <p className="mt-1 text-sm text-ink-muted">{order.placedAt}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="status-pill">{order.status}</span>
          <button
            type="button"
            className="btn btn-ghost text-sm"
            onClick={() => setShowTrack((v) => !v)}
          >
            {showTrack ? "Hide tracking" : "Track order"}
          </button>
        </div>
      </div>

      {showTrack && (
        <section className="mt-5 border border-line bg-surface p-4">
          <h2 className="font-display text-xl">Order journey</h2>
          <ol className="mt-4 space-y-0">
            {steps.map((step, index) => {
              const isLast = index === steps.length - 1;
              const done = step.state === "done" || step.state === "current";
              const active = step.state === "current";
              const skipped = step.state === "skipped";
              return (
                <li key={`${step.status}-${index}`} className="flex gap-3">
                  <div className="flex w-5 flex-col items-center">
                    <span
                      className={`mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${
                        active
                          ? "border-leaf bg-leaf"
                          : done
                            ? "border-leaf bg-leaf/30"
                            : skipped
                              ? "border-line bg-transparent"
                              : "border-line bg-white"
                      }`}
                    />
                    {!isLast && (
                      <span
                        className={`my-0.5 w-px flex-1 min-h-[1.25rem] ${
                          done && !active ? "bg-leaf/40" : "bg-line"
                        }`}
                      />
                    )}
                  </div>
                  <div className={`pb-4 ${isLast ? "pb-0" : ""}`}>
                    <p
                      className={`text-sm font-medium ${
                        skipped
                          ? "text-ink-muted/50 line-through"
                          : active
                            ? "text-ink"
                            : done
                              ? "text-ink"
                              : "text-ink-muted"
                      }`}
                    >
                      {step.status}
                      {active ? " · now" : ""}
                    </p>
                    {step.at ? (
                      <p className="mt-0.5 text-xs text-ink-muted">{step.at}</p>
                    ) : null}
                    {step.note ? (
                      <p className="mt-0.5 text-xs text-ink-muted">{step.note}</p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {showOtp && (
        <div className="mt-5 border border-[#b7d4c2] bg-[#f1f8f3] p-4">
          <p className="text-xs uppercase tracking-[0.12em] text-ink-muted">
            Delivery OTP
          </p>
          <p className="mt-1 font-display text-4xl tracking-[0.2em] text-ink">
            {order.deliveryOtp}
          </p>
          <p className="mt-2 text-sm text-[#1f5c3d]">
            Share this OTP with the delivery partner only after you receive your
            order.
          </p>
        </div>
      )}

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="border border-line bg-surface p-4">
          <h2 className="font-display text-xl">Items</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {order.items.map((item) => (
              <li
                key={`${order.id}-${item.name}`}
                className="flex justify-between gap-3 border-b border-line pb-2 last:border-0 last:pb-0"
              >
                <span>
                  {item.name}
                  <span className="text-ink-muted">
                    {" "}
                    · {item.qty} {item.unit}
                  </span>
                </span>
                <span className="shrink-0 font-medium">
                  {formatInr(item.price * item.qty)}
                </span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1.5 border-t border-line pt-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-muted">Items</dt>
              <dd>{formatInr(order.amounts.items)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">Delivery</dt>
              <dd>{formatInr(order.amounts.delivery)}</dd>
            </div>
            {order.amounts.codFee > 0 && (
              <div className="flex justify-between">
                <dt className="text-ink-muted">COD fee</dt>
                <dd>{formatInr(order.amounts.codFee)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-line pt-2 text-base font-semibold">
              <dt>Total</dt>
              <dd>{formatInr(order.amounts.total)}</dd>
            </div>
          </dl>
        </section>

        <section className="border border-line bg-surface p-4">
          <h2 className="font-display text-xl">Delivery</h2>
          <p className="mt-2 text-sm">{order.address.fullName}</p>
          <p className="text-sm text-ink-muted">{order.address.phone}</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            {order.addressLabel}
          </p>
          {order.partner ? (
            <div className="mt-3 border-t border-line pt-3 text-sm">
              <p className="font-medium text-ink">
                Delivery partner · {order.partner.name}
              </p>
              {order.partner.phone ? (
                <a
                  href={`tel:${order.partner.phone.replace(/\s/g, "")}`}
                  className="mt-0.5 inline-block text-leaf hover:underline"
                >
                  {order.partner.phone}
                </a>
              ) : (
                <p className="mt-0.5 text-ink-muted">Phone not available</p>
              )}
            </div>
          ) : (
            <p className="mt-3 text-sm text-ink-muted">
              {order.status === "Cancelled"
                ? "Cancelled"
                : "Awaiting partner assignment"}
            </p>
          )}
          <p className="mt-2 text-sm text-ink-muted">
            {order.paymentMethod === "cod"
              ? "Cash on delivery"
              : `Online · ${order.paymentStatus}`}
          </p>
        </section>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        {order.canCancel && (
          <button
            type="button"
            className="btn btn-ghost text-sm"
            disabled={busy}
            onClick={() => void cancelOrder()}
          >
            {busy ? <Spinner size="sm" /> : "Cancel order"}
          </button>
        )}
        <Link href="/shop" className="btn btn-ghost text-sm">
          Shop again
        </Link>
      </div>
    </div>
  );
}

export default function OrderDetailRoute() {
  return (
    <Suspense fallback={<PageLoader label="Loading order" />}>
      <OrderDetailPage />
    </Suspense>
  );
}
