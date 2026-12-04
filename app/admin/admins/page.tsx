"use client";

import { useCallback, useEffect, useState } from "react";
import { FiCheck, FiPlus, FiSlash, FiX } from "react-icons/fi";
import { AdminModal } from "@/components/admin/AdminModal";
import { Field } from "@/components/ui/Field";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";

type AdminRow = {
  id: string;
  email: string;
  name: string;
  phone: string;
  active: boolean;
};

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  password: "",
};

export default function AdminAdminsPage() {
  const toast = useToast();
  const [admins, setAdmins] = useState<AdminRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/admins");
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Failed to load");
      setAdmins(data.admins);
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

  async function createAdmin() {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/admins", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Failed");
      toast.success("Admin created");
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
      const res = await fetch(`/api/admin/admins/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ active: !active }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Failed");
      toast.success(active ? "Admin deactivated" : "Admin activated");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl text-ink sm:text-3xl md:text-4xl">
          Admins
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
          <TableSkeleton rows={4} cols={5} />
        ) : (
          <div className="overflow-x-auto border border-line bg-white">
            <table className="table-grid min-w-[640px]">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {admins.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-ink-muted">
                      No admins yet
                    </td>
                  </tr>
                ) : (
                  admins.map((admin) => (
                    <tr key={admin.id}>
                      <td className="font-medium">{admin.name || "—"}</td>
                      <td>{admin.email}</td>
                      <td>{admin.phone || "—"}</td>
                      <td>
                        <span className="status-pill">
                          {admin.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 text-sm text-leaf hover:underline"
                          onClick={() => toggleActive(admin.id, admin.active)}
                        >
                          {admin.active ? (
                            <FiSlash size={14} aria-hidden />
                          ) : (
                            <FiCheck size={14} aria-hidden />
                          )}
                          {admin.active ? "Deactivate" : "Activate"}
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

      <AdminModal open={open} title="Add admin" onClose={closeModal} size="lg">
        <form
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            createAdmin();
          }}
        >
          <Field label="Full name" htmlFor="ad-name">
            <input
              id="ad-name"
              className="input-field"
              placeholder="e.g. Priya Sharma"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </Field>
          <Field label="Email" htmlFor="ad-email" hint="Login email">
            <input
              id="ad-email"
              className="input-field"
              type="email"
              placeholder="admin@email.com"
              required
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
          </Field>
          <Field label="Phone" htmlFor="ad-phone" hint="Optional">
            <input
              id="ad-phone"
              className="input-field"
              placeholder="e.g. 9540995587"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            />
          </Field>
          <Field
            label="Password"
            htmlFor="admin-new-pass"
            hint="Minimum 6 characters"
          >
            <PasswordInput
              id="admin-new-pass"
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
              disabled={saving || !form.email || form.password.length < 6}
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
