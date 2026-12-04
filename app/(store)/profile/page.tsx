"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  FiClipboard,
  FiLogOut,
  FiMapPin,
  FiShoppingBag,
  FiShoppingCart,
  FiUser,
} from "react-icons/fi";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { PageLoader, Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";

type Profile = {
  id: string;
  email: string;
  name: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
};

const empty: Profile = {
  id: "",
  email: "",
  name: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  pincode: "",
};

export default function ProfilePage() {
  const router = useRouter();
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<Profile>(empty);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/account/profile");
        const data = await res.json();
        if (!data.ok) {
          router.replace("/login");
          return;
        }
        if (!cancelled) setProfile(data.user);
      } catch {
        if (!cancelled) router.replace("/login");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function saveProfile() {
    setSaving(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: profile.name,
          phone: profile.phone,
          addressLine1: profile.addressLine1,
          addressLine2: profile.addressLine2,
          city: profile.city,
          state: profile.state,
          pincode: profile.pincode,
          ...(newPassword
            ? { currentPassword, newPassword }
            : {}),
        }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Failed to save");
      setProfile(data.user);
      setCurrentPassword("");
      setNewPassword("");
      toast.success(data.message || "Saved");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Logged out");
    router.push("/");
    router.refresh();
  }

  if (loading) return <PageLoader label="Loading profile" />;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-4xl text-ink">Profile</h1>
        <button
          type="button"
          onClick={logout}
          className="btn-logout inline-flex items-center gap-1.5"
        >
          <FiLogOut size={14} aria-hidden />
          Log out
        </button>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Link
          href="/orders"
          className="inline-flex items-center gap-2 border border-line bg-white px-4 py-3 text-sm hover:border-leaf"
        >
          <FiClipboard size={16} aria-hidden />
          My orders
        </Link>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 border border-line bg-white px-4 py-3 text-sm hover:border-leaf"
        >
          <FiShoppingBag size={16} aria-hidden />
          Continue shopping
        </Link>
        <Link
          href="/cart"
          className="inline-flex items-center gap-2 border border-line bg-white px-4 py-3 text-sm hover:border-leaf"
        >
          <FiShoppingCart size={16} aria-hidden />
          Cart
        </Link>
      </div>

      <section className="mt-8 border border-line bg-white p-5 sm:p-6">
        <h2 className="flex items-center gap-2 font-display text-2xl">
          <FiUser size={18} aria-hidden />
          Account
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="text-sm sm:col-span-2">
            Email
            <input
              className="input-field mt-1 bg-[#f3f5f2]"
              value={profile.email}
              disabled
            />
          </label>
          <label className="text-sm">
            Full name
            <input
              className="input-field mt-1"
              value={profile.name}
              onChange={(e) =>
                setProfile((p) => ({ ...p, name: e.target.value }))
              }
            />
          </label>
          <label className="text-sm">
            Phone
            <input
              className="input-field mt-1"
              value={profile.phone}
              onChange={(e) =>
                setProfile((p) => ({ ...p, phone: e.target.value }))
              }
            />
          </label>
        </div>
      </section>

      <section className="mt-6 border border-line bg-white p-5 sm:p-6">
        <h2 className="flex items-center gap-2 font-display text-2xl">
          <FiMapPin size={18} aria-hidden />
          Delivery address
        </h2>
        <div className="mt-4 grid gap-3">
          <input
            className="input-field"
            placeholder="Address line 1"
            value={profile.addressLine1}
            onChange={(e) =>
              setProfile((p) => ({ ...p, addressLine1: e.target.value }))
            }
          />
          <input
            className="input-field"
            placeholder="Address line 2 (optional)"
            value={profile.addressLine2}
            onChange={(e) =>
              setProfile((p) => ({ ...p, addressLine2: e.target.value }))
            }
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              className="input-field"
              placeholder="City"
              value={profile.city}
              onChange={(e) =>
                setProfile((p) => ({ ...p, city: e.target.value }))
              }
            />
            <input
              className="input-field"
              placeholder="State"
              value={profile.state}
              onChange={(e) =>
                setProfile((p) => ({ ...p, state: e.target.value }))
              }
            />
            <input
              className="input-field"
              placeholder="PIN code"
              value={profile.pincode}
              onChange={(e) =>
                setProfile((p) => ({ ...p, pincode: e.target.value }))
              }
            />
          </div>
        </div>
      </section>

      <section className="mt-6 border border-line bg-white p-5 sm:p-6">
        <h2 className="font-display text-2xl">Change password</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="text-sm font-medium" htmlFor="cur-pass">
              Current password
            </label>
            <PasswordInput
              id="cur-pass"
              className="mt-1"
              value={currentPassword}
              onChange={setCurrentPassword}
              autoComplete="current-password"
            />
          </div>
          <div>
            <label className="text-sm font-medium" htmlFor="new-pass">
              New password
            </label>
            <PasswordInput
              id="new-pass"
              className="mt-1"
              value={newPassword}
              onChange={setNewPassword}
              placeholder="Min 6 characters"
              autoComplete="new-password"
            />
          </div>
        </div>
        <p className="mt-2 text-xs text-ink-muted">
          Leave blank to keep your current password.
        </p>
      </section>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          className="btn btn-primary"
          disabled={saving}
          onClick={saveProfile}
        >
          {saving && (
            <Spinner size="sm" className="border-white/30 border-t-white" />
          )}
          {saving ? "Saving…" : "Save profile"}
        </button>
      </div>
    </div>
  );
}
