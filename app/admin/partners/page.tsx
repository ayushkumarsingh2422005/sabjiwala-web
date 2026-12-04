"use client";

import { useCallback, useEffect, useState } from "react";
import { FiCheck, FiPlus, FiSlash, FiX } from "react-icons/fi";
import { AdminModal } from "@/components/admin/AdminModal";
import { Field } from "@/components/ui/Field";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";

type PartnerRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  zone: string;
  active: boolean;
};

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  zone: "",
  password: "",
};

export default function AdminPartnersPage() {
  const toast = useToast();
  const [partners, setPartners] = useState<PartnerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/partners");
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Failed to load");
      setPartners(data.partners);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  function closeModal() {
    setOpen(false);
    setForm(emptyForm);
  }

  async function createPartner() {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/partners", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Failed");
      toast.success("Partner created");
      closeModal();
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(id: string, active: boolean) {
    try {
      const res = await fetch(`/api/admin/partners/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ active: !active }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Failed");
      toast.success(active ? "Partner deactivated" : "Partner activated");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl text-ink sm:text-3xl md:text-4xl">
          Delivery partners
        </h1>
        <button
          type="button"
          className="btn btn-primary inline-flex items-center gap-1.5 py-2 text-sm"
          onClick={() => setOpen(true)}
        >
          <FiPlus size={16} aria-hidden />
          Add
        </button>
      </div>

      <div className="mt-8">
        {loading ? (
          <TableSkeleton rows={5} cols={6} />
        ) : (
          <div className="overflow-x-auto border border-line bg-white">
            <table className="table-grid min-w-[720px]">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Zone</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {partners.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-ink-muted">
                      No partners yet
                    </td>
                  </tr>
                ) : (
                  partners.map((partner) => (
                    <tr key={partner.id}>
                      <td className="font-medium">{partner.name}</td>
                      <td>{partner.email || "—"}</td>
                      <td>{partner.phone || "—"}</td>
                      <td>{partner.zone || "—"}</td>
                      <td>
                        <span className="status-pill">
                          {partner.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 text-sm text-leaf hover:underline"
                          onClick={() =>
                            toggleActive(partner.id, partner.active)
                          }
                        >
                          {partner.active ? (
                            <FiSlash size={14} aria-hidden />
                          ) : (
                            <FiCheck size={14} aria-hidden />
                          )}
                          {partner.active ? "Deactivate" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AdminModal open={open} title="Add partner" onClose={closeModal} size="lg">
        <form
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            createPartner();
          }}
        >
          <Field label="Full name" htmlFor="pt-name">
            <input
              id="pt-name"
              className="input-field"
              placeholder="e.g. Vikram Singh"
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </Field>
          <Field label="Email" htmlFor="pt-email" hint="Login email">
            <input
              id="pt-email"
              className="input-field"
              type="email"
              placeholder="partner@email.com"
              required
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
          </Field>
          <Field label="Phone" htmlFor="pt-phone">
            <input
              id="pt-phone"
              className="input-field"
              placeholder="e.g. 9811122233"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            />
          </Field>
          <Field label="Zone / area" htmlFor="pt-zone" hint="Delivery coverage">
            <input
              id="pt-zone"
              className="input-field"
              placeholder="e.g. North Indore"
              value={form.zone}
              onChange={(e) => setForm((f) => ({ ...f, zone: e.target.value }))}
            />
          </Field>
          <Field
            label="Password"
            htmlFor="partner-new-pass"
            hint="Minimum 6 characters"
            className="sm:col-span-2"
          >
            <PasswordInput
              id="partner-new-pass"
              value={form.password}
              onChange={(password) => setForm((f) => ({ ...f, password }))}
              placeholder="Create a password"
              autoComplete="new-password"
            />
          </Field>
          <div className="mt-2 flex justify-end gap-2 border-t border-line pt-4 sm:col-span-2">
            <button
              type="button"
              className="btn btn-ghost inline-flex items-center gap-1.5"
              onClick={closeModal}
            >
              <FiX size={14} aria-hidden />
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-dark inline-flex items-center gap-1.5"
              disabled={
                saving || !form.name || !form.email || form.password.length < 6
              }
            >
              {saving ? (
                <Spinner size="sm" className="border-white/30 border-t-white" />
              ) : (
                <FiPlus size={14} aria-hidden />
              )}
              {saving ? "Creating…" : "Create"}
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
