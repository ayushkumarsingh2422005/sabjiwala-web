import Link from "next/link";
import { formatInr, orders } from "@/lib/mock-data";

const mine = orders.filter(
  (o) =>
    o.partner === "Vikram Singh" ||
    ["Assigned", "Out for Delivery"].includes(o.status),
);

const statuses = [
  "Assigned",
  "Picked",
  "Out for Delivery",
  "Delivered",
  "Failed",
] as const;

export default function PartnerHomePage() {
  return (
    <div>
      <h1 className="font-display text-4xl text-ink">Today&apos;s runs</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Update status as you deliver · no external courier apps
      </p>

      <div className="mt-6 grid grid-cols-3 gap-3">
        {[
          { label: "Assigned", value: "2" },
          { label: "In transit", value: "1" },
          { label: "Done", value: "3" },
        ].map((s) => (
          <div key={s.label} className="border border-line bg-white p-3 text-center">
            <p className="font-display text-2xl">{s.value}</p>
            <p className="text-[0.65rem] uppercase tracking-[0.1em] text-ink-muted">
              {s.label}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 space-y-4">
        {mine.map((order) => (
          <article key={order.id} className="border border-line bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-display text-2xl">{order.id}</p>
                <p className="mt-1 text-sm">{order.customer}</p>
                <p className="text-sm text-ink-muted">{order.address}</p>
              </div>
              <span className="status-pill">{order.status}</span>
            </div>
            <ul className="mt-3 text-sm text-ink-muted">
              {order.items.map((item) => (
                <li key={item.name}>
                  {item.name} · {item.qty} {item.unit}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm font-semibold">{formatInr(order.total)}</p>

            <div className="mt-4 flex flex-wrap gap-2">
              {statuses.map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`px-3 py-2 text-xs border transition-colors ${
                    order.status === status
                      ? "border-ink bg-ink text-white"
                      : "border-line bg-surface text-ink-muted hover:border-ink hover:text-ink"
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
            <Link
              href={`/partner/orders/${order.id}`}
              className="mt-4 inline-block text-sm text-leaf hover:underline"
            >
              Open detail →
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
