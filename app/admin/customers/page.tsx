"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { FiSearch } from "react-icons/fi";
import { PageLoader } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import { formatInr } from "@/lib/money";

type CustomerRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  orderCount: number;
  totalSpent: number;
  ongoing: number;
  delivered: number;
  cancelled: number;
  lastOrderAt: string | null;
  createdAt: string;
  active: boolean;
};

export default function AdminCustomersPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [customers, setCustomers] = useState<CustomerRow[]>([]);

  const load = useCallback(
    async (search?: string) => {
      try {
        const query = (search ?? q).trim();
        const res = await fetch(
          `/api/admin/customers${query ? `?q=${encodeURIComponent(query)}` : ""}`,
        );
        const data = await res.json();
        if (!data.ok) throw new Error(data.message || "Failed");
        setCustomers(data.customers);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to load");
      } finally {
        setLoading(false);
      }
    },
    [q, toast],
  );

  useEffect(() => {
    void load("");
    // initial load only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return <PageLoader label="Loading customers" />;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl text-ink sm:text-3xl md:text-4xl">
            Customers
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            All shoppers and their purchase history
          </p>
        </div>
        <form
          className="flex w-full max-w-sm gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setLoading(true);
            void load();
          }}
        >
          <label className="relative min-w-0 flex-1">
            <FiSearch
              size={14}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-muted"
              aria-hidden
            />
            <input
              className="input-field w-full py-2 text-sm !pl-10"
              placeholder="Search name, email, phone…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
          <button type="submit" className="btn btn-dark py-2 text-sm">
            Search
          </button>
        </form>
      </div>

      {customers.length === 0 ? (
        <p className="mt-10 text-ink-muted">No customers found.</p>
      ) : (
        <div className="mt-8 overflow-x-auto border border-line bg-white">
          <table className="table-grid min-w-[720px]">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Orders</th>
                <th>Ongoing</th>
                <th>Delivered</th>
                <th>Spent</th>
                <th>Last order</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <td>
                    <p className="font-medium">
                      {c.name || "—"}
                    </p>
                    <p className="max-w-[14rem] truncate text-xs text-ink-muted">
                      {c.email}
                    </p>
                    {c.phone ? (
                      <p className="text-xs text-ink-muted">{c.phone}</p>
                    ) : null}
                  </td>
                  <td>{c.orderCount}</td>
                  <td>{c.ongoing}</td>
                  <td>{c.delivered}</td>
                  <td>{formatInr(c.totalSpent)}</td>
                  <td className="text-sm text-ink-muted">
                    {c.lastOrderAt || "—"}
                  </td>
                  <td>
                    <Link
                      href={`/admin/customers/${c.id}`}
                      className="text-sm text-leaf hover:underline"
                    >
                      View history →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
