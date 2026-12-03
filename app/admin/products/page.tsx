import Image from "next/image";
import { formatInr, products } from "@/lib/mock-data";

export default function AdminProductsPage() {
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl text-ink">Products</h1>
          <p className="mt-2 text-sm text-ink-muted">
            Vegetables & seeds · Cloudinary media later
          </p>
        </div>
        <button type="button" className="btn btn-primary">
          Add product
        </button>
      </div>

      <div className="mt-8 overflow-x-auto border border-line bg-white">
        <table className="table-grid min-w-[720px]">
          <thead>
            <tr>
              <th>Product</th>
              <th>Type</th>
              <th>Price</th>
              <th>Stock</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <div className="relative h-12 w-12 overflow-hidden bg-bg-deep">
                      <Image
                        src={product.image}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="48px"
                      />
                    </div>
                    <div>
                      <p className="font-medium">{product.name}</p>
                      <p className="text-xs text-ink-muted">/{product.unit}</p>
                    </div>
                  </div>
                </td>
                <td className="capitalize">{product.type}</td>
                <td>{formatInr(product.price)}</td>
                <td>{product.stock}</td>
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
    </div>
  );
}
