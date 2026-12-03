import Link from "next/link";
import { formatInr, orders, partners, products } from "@/lib/mock-data";

export default function AdminDashboard() {
  const pending = orders.filter((o) =>
    ["Paid", "Confirmed", "Assigned"].includes(o.status),
  );
  const lowStock = products.filter((p) => p.stock < 50);

  return (
    <div>
      <h1 className="font-display text-4xl text-ink">Dashboard</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Live ops overview · Telegram alerts mocked in Settings
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Orders today", value: "12" },
          { label: "Pending assign", value: String(pending.length) },
          { label: "Active partners", value: String(partners.filter((p) => p.active).length) },
          { label: "Low stock SKUs", value: String(lowStock.length) },
        ].map((stat) => (
          <div key={stat.label} className="border border-line bg-white p-5">
            <p className="text-xs uppercase tracking-[0.12em] text-ink-muted">
              {stat.label}
            </p>
            <p className="mt-3 font-display text-4xl">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-8 xl:grid-cols-2">
        <section>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl">Recent orders</h2>
            <Link href="/admin/orders" className="text-sm text-leaf hover:underline">
              View all
            </Link>
          </div>
          <table className="table-grid mt-4 bg-white">
            <thead>
              <tr>
                <th>Order</th>
                <th>Status</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 4).map((order) => (
                <tr key={order.id}>
                  <td>
                    <p className="font-medium">{order.id}</p>
                    <p className="text-xs text-ink-muted">{order.customer}</p>
                  </td>
                  <td>
                    <span className="status-pill">{order.status}</span>
                  </td>
                  <td>{formatInr(order.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl">Low stock</h2>
            <Link href="/admin/inventory" className="text-sm text-leaf hover:underline">
              Inventory
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-line border border-line bg-white">
            {lowStock.map((p) => (
              <li
                key={p.id}
                className="flex items-center justify-between px-4 py-3 text-sm"
              >
                <span>{p.name}</span>
                <span className="text-danger">{p.stock} left</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 border border-line bg-[#1f2a22] p-5 text-[#e8f0e6]">
            <p className="text-xs uppercase tracking-[0.14em] text-[#9bb59f]">
              Telegram
            </p>
            <p className="mt-2 text-sm leading-relaxed">
              New paid order ORD-1042 · Ananya Sharma · {formatInr(246)} — chat
              preview for admin bot.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
