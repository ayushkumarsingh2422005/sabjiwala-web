import Link from "next/link";
import { formatInr, orders } from "@/lib/mock-data";

const customerOrders = orders.filter((o) =>
  ["Paid", "Assigned", "Out for Delivery", "Delivered"].includes(o.status),
);

export default function OrdersPage() {
  return (
    <div className="w-full px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-5xl text-ink">Your orders</h1>
      <p className="mt-2 text-ink-muted">
        Track deliveries from Nakai Organic partners
      </p>

      <div className="mt-10 space-y-4">
        {customerOrders.map((order) => (
          <article
            key={order.id}
            className="border border-line bg-surface p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-display text-2xl">{order.id}</p>
                <p className="mt-1 text-sm text-ink-muted">{order.placedAt}</p>
              </div>
              <span className="status-pill">{order.status}</span>
            </div>
            <ul className="mt-4 space-y-1 text-sm text-ink-muted">
              {order.items.map((item) => (
                <li key={item.name}>
                  {item.name} · {item.qty} {item.unit}
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              <p className="text-sm">
                {order.partner
                  ? `Partner: ${order.partner}`
                  : "Awaiting partner assignment"}
              </p>
              <p className="font-semibold">{formatInr(order.total)}</p>
            </div>
          </article>
        ))}
      </div>

      <Link href="/shop" className="btn btn-ghost mt-10">
        Shop again
      </Link>
    </div>
  );
}
