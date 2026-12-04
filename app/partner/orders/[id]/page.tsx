import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { formatInr, orders } from "@/lib/mock-data";
import { CardListSkeleton } from "@/components/ui/Skeleton";

export function generateStaticParams() {
  return orders.map((order) => ({ id: order.id }));
}

async function OrderDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = orders.find((o) => o.id === id);
  if (!order) notFound();

  return (
    <>
      <Link href="/partner" className="text-sm text-ink-muted hover:text-ink">
        ← All runs
      </Link>
      <h1 className="mt-4 font-display text-4xl text-ink">{order.id}</h1>
      <span className="status-pill mt-3 inline-flex">{order.status}</span>

      <section className="mt-8 border border-line bg-white p-5">
        <h2 className="font-display text-xl">Customer</h2>
        <p className="mt-2">{order.customer}</p>
        <p className="text-sm text-ink-muted">{order.phone}</p>
        <p className="mt-3 text-sm leading-relaxed">{order.address}</p>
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
        <p className="mt-4 font-semibold">
          Collect / COD note · {formatInr(order.total)} paid online
        </p>
      </section>

      <section className="mt-4 border border-line bg-white p-5">
        <h2 className="font-display text-xl">Update status</h2>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {["Picked", "Out for Delivery", "Delivered", "Failed"].map((s) => (
            <button
              key={s}
              type="button"
              className="btn btn-ghost justify-start text-sm"
            >
              Mark {s}
            </button>
          ))}
        </div>
        <label className="mt-5 block text-sm">
          Delivery note / failure reason
          <textarea
            className="input-field mt-1 min-h-24"
            placeholder="Optional note…"
          />
        </label>
        <button type="button" className="btn btn-primary mt-4">
          Save update
        </button>
        <p className="mt-3 text-xs text-ink-muted">
          Proof photo upload via Cloudinary comes in a later phase.
        </p>
      </section>
    </>
  );
}

export default function PartnerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div>
      <Suspense fallback={<CardListSkeleton count={1} />}>
        <OrderDetail params={params} />
      </Suspense>
    </div>
  );
}
