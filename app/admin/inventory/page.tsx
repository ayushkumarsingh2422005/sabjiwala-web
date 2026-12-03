import { products } from "@/lib/mock-data";

export default function AdminInventoryPage() {
  return (
    <div>
      <h1 className="font-display text-4xl text-ink">Inventory</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Adjust stock · low-stock threshold mock: 50
      </p>

      <div className="mt-8 space-y-3">
        {products.map((product) => {
          const low = product.stock < 50;
          return (
            <div
              key={product.id}
              className="flex flex-col gap-4 border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-medium">{product.name}</p>
                <p className="text-xs text-ink-muted capitalize">
                  {product.type} · {product.unit}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {low && <span className="status-pill text-danger">Low</span>}
                <div className="flex border border-line">
                  <button type="button" className="px-3 py-2 text-sm">
                    −
                  </button>
                  <span className="min-w-14 border-x border-line px-3 py-2 text-center text-sm font-semibold">
                    {product.stock}
                  </span>
                  <button type="button" className="px-3 py-2 text-sm">
                    +
                  </button>
                </div>
                <button type="button" className="btn btn-ghost px-3 py-2 text-sm">
                  Save
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
