import { formatInr, orders, partners } from "@/lib/mock-data";

export default function AdminOrdersPage() {
  return (
    <div>
      <h1 className="font-display text-4xl text-ink">Orders</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Accept, assign partners, manage refunds
      </p>

      <div className="mt-8 space-y-4">
        {orders.map((order) => (
          <article key={order.id} className="border border-line bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-display text-2xl">{order.id}</p>
                <p className="mt-1 text-sm text-ink-muted">
                  {order.customer} · {order.phone}
                </p>
                <p className="mt-1 text-sm text-ink-muted">{order.address}</p>
              </div>
              <div className="text-right">
                <span className="status-pill">{order.status}</span>
                <p className="mt-2 font-semibold">{formatInr(order.total)}</p>
                <p className="text-xs text-ink-muted">{order.placedAt}</p>
              </div>
            </div>

            <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-muted">
              {order.items.map((item) => (
                <li key={item.name}>
                  {item.name} × {item.qty}
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-4">
              <select
                className="input-field max-w-xs py-2 text-sm"
                defaultValue={order.partner ?? ""}
              >
                <option value="">Assign partner…</option>
                {partners
                  .filter((p) => p.active)
                  .map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name} · {p.zone}
                    </option>
                  ))}
              </select>
              <button type="button" className="btn btn-primary py-2 text-sm">
                Confirm assign
              </button>
              <button type="button" className="btn btn-ghost py-2 text-sm">
                Cancel / refund
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
