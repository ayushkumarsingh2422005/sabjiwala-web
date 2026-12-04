"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { PageLoader, Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import { formatInr } from "@/lib/money";

type OrderDetail = {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  notes: string;
  addressLabel: string;
  requiresDeliveryOtp?: boolean;
  address: {
    fullName: string;
    phone: string;
    line1: string;
    landmark?: string;
    city: string;
    pincode: string;
  };
  items: { name: string; qty: number; unit: string; price: number }[];
  amounts: { total: number; codFee: number };
};

function PartnerOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [nextStatuses, setNextStatuses] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [deliveryOtp, setDeliveryOtp] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/partner/orders/${params.id}`);
      const data = await res.json();
      if (res.status === 404) {
        toast.error("Order not found");
        router.replace("/partner");
        return;
      }
      if (!data.ok) throw new Error(data.message || "Failed");
      setOrder(data.order);
      setNextStatuses(data.nextStatuses || []);
      setNotes("");
      setDeliveryOtp("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [params.id, router, toast]);

  useEffect(() => {
    void load();
  }, [load]);

  async function mark(status: string) {
    if (!order) return;
    if (
      status === "Delivered" &&
      order.requiresDeliveryOtp &&
      !deliveryOtp.trim()
    ) {
      toast.warning("Enter the customer delivery OTP first");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/partner/orders/${order.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          status,
          notes: notes.trim() || undefined,
          deliveryOtp: deliveryOtp.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Update failed");
      toast.success(`Marked ${status}`);
      setOrder(data.order);
      setNextStatuses(data.nextStatuses || []);
      setNotes("");
      setDeliveryOtp("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <PageLoader label="Loading order" />;
  if (!order) return null;

  const collectLabel =
    order.paymentMethod === "cod"
      ? `Collect COD · ${formatInr(order.amounts.total)}`
      : `Paid online · ${formatInr(order.amounts.total)}`;

  return (
    <div>
      <Link href="/partner" className="text-sm text-ink-muted hover:text-ink">
        ← All runs
      </Link>
      <h1 className="mt-4 break-words font-display text-2xl text-ink sm:text-3xl md:text-4xl">
        {order.orderNumber}
      </h1>
      <span className="status-pill mt-3 inline-flex">{order.status}</span>

      <section className="mt-8 border border-line bg-white p-5">
        <h2 className="font-display text-xl">Customer</h2>
        <p className="mt-2">{order.address.fullName}</p>
        <p className="text-sm text-ink-muted">{order.address.phone}</p>
        <p className="mt-3 text-sm leading-relaxed">{order.addressLabel}</p>
      </section>

      <section className="mt-4 border border-line bg-white p-5">
        <h2 className="font-display text-xl">Items</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {order.items.map((item) => (
            <li
              key={item.name}
              className="flex justify-between border-b border-line pb-2"
            >
              <span>{item.name}</span>
              <span className="text-ink-muted">
                {item.qty} {item.unit}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 font-semibold">{collectLabel}</p>
      </section>

      <section className="mt-4 border border-line bg-white p-5">
        <h2 className="font-display text-xl">Update status</h2>
        {nextStatuses.includes("Delivered") && order.requiresDeliveryOtp && (
          <label className="mt-4 block text-sm">
            Customer delivery OTP
            <input
              className="input-field mt-1 max-w-[10rem] tracking-[0.2em]"
              inputMode="numeric"
              maxLength={6}
              placeholder="4-digit OTP"
              value={deliveryOtp}
              onChange={(e) =>
                setDeliveryOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
            />
            <span className="mt-1 block text-xs text-ink-muted">
              Ask the customer for their OTP only after handing over the order.
            </span>
          </label>
        )}
        {nextStatuses.length === 0 ? (
          <p className="mt-4 text-sm text-ink-muted">
            No further status changes available for this order.
          </p>
        ) : (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {nextStatuses.map((s) => (
              <button
                key={s}
                type="button"
                disabled={saving}
                className="btn btn-ghost justify-start text-sm"
                onClick={() => void mark(s)}
              >
                Mark {s}
              </button>
            ))}
          </div>
        )}
        <label className="mt-5 block text-sm">
          Delivery note / failure reason
          <textarea
            className="input-field mt-1 min-h-24"
            placeholder="Optional note…"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>
        {order.notes ? (
          <p className="mt-3 whitespace-pre-wrap text-xs text-ink-muted">
            Prior notes:{"\n"}
            {order.notes}
          </p>
        ) : null}
        {saving && (
          <div className="mt-4">
            <Spinner size="sm" />
          </div>
        )}
        <p className="mt-3 text-xs text-ink-muted">
          Proof photo upload via Cloudinary comes in a later phase.
        </p>
      </section>
    </div>
  );
}

export default function PartnerOrderDetailRoute() {
  return (
    <Suspense fallback={<PageLoader label="Loading order" />}>
      <PartnerOrderDetailPage />
    </Suspense>
  );
}
