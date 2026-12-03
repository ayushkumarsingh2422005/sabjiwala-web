import { partners } from "@/lib/mock-data";

export default function AdminPartnersPage() {
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl text-ink">Delivery partners</h1>
          <p className="mt-2 text-sm text-ink-muted">
            In-house only · no external logistics
          </p>
        </div>
        <button type="button" className="btn btn-primary">
          Add partner
        </button>
      </div>

      <div className="mt-8 overflow-x-auto border border-line bg-white">
        <table className="table-grid min-w-[640px]">
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Zone</th>
              <th>Today</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {partners.map((partner) => (
              <tr key={partner.id}>
                <td className="font-medium">{partner.name}</td>
                <td>{partner.phone}</td>
                <td>{partner.zone}</td>
                <td>{partner.ordersToday} orders</td>
                <td>
                  <span className="status-pill">
                    {partner.active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td>
                  <button type="button" className="text-sm text-leaf hover:underline">
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form className="mt-10 w-full border border-line bg-white p-6">
        <h2 className="font-display text-2xl">Quick add</h2>
        <div className="mt-4 grid gap-3">
          <input className="input-field" placeholder="Full name" />
          <input className="input-field" placeholder="Phone number" />
          <input className="input-field" placeholder="Zone / area" />
          <button type="button" className="btn btn-dark mt-2 w-fit">
            Create partner account
          </button>
        </div>
      </form>
    </div>
  );
}
