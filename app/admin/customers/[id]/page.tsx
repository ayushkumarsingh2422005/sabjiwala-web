"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { PageLoader } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import { formatInr } from "@/lib/money";

type OrderRow = {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  placedAt: string;
  addressLabel: string;
  deliveryOtp?: string;
  partner: { name: string } | null;
  items: { name: string; qty: number; unit: string }[];
  amounts: { total: number };
};

type Detail = {
  customer: {
    id: string;
    name: string;
    email: string;
    phone: string;
    addressLine1: string;
    addressLine2: string;
    city: string;
    state: string;
    pincode: string;
    createdAt: string;
  };
  stats: {
    orderCount: number;
    ongoing: number;
    done: number;
    totalSpent: number;
  };
  orders: OrderRow[];
};

function OrderCard({ order }: { order: OrderRow }) {
  return (
    <article className="border border-line bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-display text-xl">{order.orderNumber}</p>
          <p className="mt-0.5 text-xs text-ink-muted">{order.placedAt}</p>
        </div>
        <span className="status-pill">{order.status}</span>
      </div>
      <ul className="mt-3 space-y-0.5 text-sm text-ink-muted">
        {order.items.map((item) => (
          <li key={`${order.id}-${item.name}`}>
            {item.name} · {item.qty} {item.unit}
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-sm">
        <p className="text-ink-muted">
          {order.paymentMethod === "cod" ? "COD" : `Online · ${order.paymentStatus}`}
          {order.partner ? ` · ${order.partner.name}` : ""}
          {order.deliveryOtp ? ` · OTP ${order.deliveryOtp}` : ""}
        </p>
        <p className="font-semibold">{formatInr(order.amounts.total)}</p>
      </div>
      {order.addressLabel ? (
        <p className="mt-2 text-xs text-ink-muted">{order.addressLabel}</p>
      ) : null}
    </article>
  );
}

function AdminCustomerDetailPage() {
  const params = useParams<{ id: string }>();
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<Detail | null>(null);
  const [tab, setTab] = useState<"all" | "ongoing" | "done">("all");

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/customers/${params.id}`);
      const json = await res.json();
      if (!json.ok) throw new Error(json.message || "Failed");
      setData(json);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [params.id, toast]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <PageLoader label="Loading customer" />;
  if (!data) {
    return (
      <div>
        <Link href="/admin/customers" className="text-sm text-ink-muted hover:text-ink">
          ← Customers
        </Link>
        <p className="mt-6 text-ink-muted">Customer not found.</p>
      </div>
    );
  }

  const { customer, stats, orders } = data;
  const filtered =
    tab === "ongoing"
      ? orders.filter((o) =>
          [
            "Placed",
            "Paid",
            "Confirmed",
            "Assigned",
            "Picked",
            "Out for Delivery",
          ].includes(o.status),
        )
      : tab === "done"
        ? orders.filter((o) =>
            ["Delivered", "Cancelled", "Failed"].includes(o.status),
          )
        : orders;

  const address = [
    customer.addressLine1,
    customer.addressLine2,
    customer.city,
    customer.state,
    customer.pincode,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div>
      <Link
        href="/admin/customers"
        className="text-sm text-ink-muted hover:text-ink"
      >
        ← Customers
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="break-words font-display text-2xl text-ink sm:text-3xl md:text-4xl">
            {customer.name || customer.email}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">{customer.email}</p>
          {customer.phone ? (
            <p className="text-sm text-ink-muted">{customer.phone}</p>
          ) : null}
          {address ? (
            <p className="mt-2 max-w-lg text-sm text-ink-muted">{address}</p>
          ) : null}
          <p className="mt-1 text-xs text-ink-muted">
            Joined {customer.createdAt}
          </p>
        </div>
        <Link
          href="/admin/orders"
          className="text-sm text-leaf hover:underline"
        >
          All orders board →
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Total orders", value: String(stats.orderCount) },
          { label: "Ongoing", value: String(stats.ongoing) },
          { label: "Done", value: String(stats.done) },
          { label: "Spent", value: formatInr(stats.totalSpent) },
        ].map((s) => (
          <div key={s.label} className="border border-line bg-white p-4">
            <p className="text-xs uppercase tracking-[0.1em] text-ink-muted">
              {s.label}
            </p>
            <p className="mt-2 font-display text-3xl">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {(
          [
            { id: "all", label: "All" },
            { id: "ongoing", label: "Ongoing" },
            { id: "done", label: "Done" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`border px-3 py-1.5 text-sm transition-colors ${
              tab === t.id
                ? "border-ink bg-ink text-white"
                : "border-line bg-white text-ink-muted hover:border-ink hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="mt-6 text-ink-muted">No orders in this view.</p>
      ) : (
        <div className="mt-6 space-y-3">
          {filtered.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminCustomerDetailRoute() {
  return (
    <Suspense fallback={<PageLoader label="Loading customer" />}>
      <AdminCustomerDetailPage />
    </Suspense>
  );
}
