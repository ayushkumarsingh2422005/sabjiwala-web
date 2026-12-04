"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";

export default function AdminLoginPage() {
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function login() {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password, role: "admin" }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Invalid login");
      toast.success("Logged in");
      router.push("/admin");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-shell flex min-h-full items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm border border-line bg-white p-6">
        <BrandLogo
          href="/"
          height={44}
          className="justify-center"
          wordmarkClassName="font-display text-xl text-ink"
        />
        <p className="mt-3 text-center text-xs uppercase tracking-[0.14em] text-ink-muted">
          Admin
        </p>
        <h1 className="mt-2 text-center font-display text-3xl text-ink">
          Sign in
        </h1>
        <div className="mt-6 space-y-3">
          <div>
            <label className="text-sm font-medium" htmlFor="a-email">
              Email
            </label>
            <input
              id="a-email"
              type="email"
              className="input-field mt-1"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>
          <div>
            <label className="text-sm font-medium" htmlFor="a-pass">
              Password
            </label>
            <PasswordInput
              id="a-pass"
              className="mt-1"
              value={password}
              onChange={setPassword}
              autoComplete="current-password"
            />
          </div>
          <Link
            href="/forgot-password?from=admin"
            className="block text-right text-xs text-leaf hover:underline"
          >
            Forgot password?
          </Link>
          <button
            type="button"
            className="btn btn-primary w-full"
            disabled={loading}
            onClick={login}
          >
            {loading && (
              <Spinner size="sm" className="border-white/30 border-t-white" />
            )}
            {loading ? "Signing in…" : "Enter admin"}
          </button>
        </div>

        <Link href="/" className="mt-6 block text-center text-xs text-ink-muted">
          ← Storefront
        </Link>
      </div>
    </div>
  );
}
