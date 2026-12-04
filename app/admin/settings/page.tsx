"use client";

import { useCallback, useEffect, useState } from "react";
import { Field } from "@/components/ui/Field";
import { PageLoader, Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";

type Settings = {
  minOrder: number;
  deliveryFee: number;
  codFee: number;
  serviceAreas: string;
  telegramChatId: string;
  businessName: string;
};

type Integrations = Record<string, string>;

export default function AdminSettingsPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Settings>({
    minOrder: 99,
    deliveryFee: 30,
    codFee: 20,
    serviceAreas: "",
    telegramChatId: "",
    businessName: "Nakai Organic",
  });
  const [integrations, setIntegrations] = useState<Integrations>({});

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/settings");
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Failed");
      setForm(data.settings);
      setIntegrations(data.integrations || {});
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  async function save() {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Save failed");
      setForm(data.settings);
      toast.success("Settings saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <PageLoader label="Loading settings" />;

  return (
    <div className="w-full">
      <h1 className="font-display text-2xl text-ink sm:text-3xl md:text-4xl">
        Settings
      </h1>

      <section className="mt-8 border border-line bg-white p-6">
        <h2 className="font-display text-2xl">Delivery</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Field label="Business name">
            <input
              className="input-field"
              value={form.businessName}
              onChange={(e) =>
                setForm((f) => ({ ...f, businessName: e.target.value }))
              }
            />
          </Field>
          <Field label="Min order (₹)">
            <input
              className="input-field"
              type="number"
              min={0}
              value={form.minOrder}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  minOrder: Number(e.target.value) || 0,
                }))
              }
            />
          </Field>
          <Field label="Delivery fee (₹)">
            <input
              className="input-field"
              type="number"
              min={0}
              value={form.deliveryFee}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  deliveryFee: Number(e.target.value) || 0,
                }))
              }
            />
          </Field>
          <Field label="COD fee (₹)">
            <input
              className="input-field"
              type="number"
              min={0}
              value={form.codFee}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  codFee: Number(e.target.value) || 0,
                }))
              }
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Service areas / zones">
              <input
                className="input-field"
                value={form.serviceAreas}
                onChange={(e) =>
                  setForm((f) => ({ ...f, serviceAreas: e.target.value }))
                }
                placeholder="Indore — North, Central, South"
              />
            </Field>
          </div>
        </div>
      </section>

      <section className="mt-6 border border-line bg-white p-6">
        <h2 className="font-display text-2xl">Integrations</h2>
        <ul className="mt-4 space-y-4 text-sm">
          {[
            {
              name: "Razorpay",
              detail: "Payments + webhooks + refunds",
              status: integrations.razorpay || "—",
            },
            {
              name: "Brevo",
              detail: "Transactional mail (welcome, reset, orders)",
              status: integrations.brevo || "—",
            },
            {
              name: "Cloudinary",
              detail: "Product & proof media",
              status: integrations.cloudinary || "—",
            },
            {
              name: "Telegram bot",
              detail: "Admin activity notifications",
              status: integrations.telegram || "—",
            },
          ].map((item) => (
            <li
              key={item.name}
              className="flex items-start justify-between gap-4 border-b border-line pb-3"
            >
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-ink-muted">{item.detail}</p>
              </div>
              <span className="status-pill shrink-0">{item.status}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4">
          <Field
            label="Telegram chat ID"
            hint="Comma-separated for multiple chats, e.g. -100111,-100222"
          >
            <input
              className="input-field"
              value={form.telegramChatId}
              onChange={(e) =>
                setForm((f) => ({ ...f, telegramChatId: e.target.value }))
              }
              placeholder="-100xxxxxxxxxx, 123456789"
            />
          </Field>
        </div>
        <button
          type="button"
          className="btn btn-primary mt-4 inline-flex items-center gap-2"
          disabled={saving}
          onClick={() => void save()}
        >
          {saving ? (
            <Spinner size="sm" className="border-white/30 border-t-white" />
          ) : (
            "Save settings"
          )}
        </button>
      </section>
    </div>
  );
}
