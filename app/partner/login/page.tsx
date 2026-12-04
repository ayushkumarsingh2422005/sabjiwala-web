"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";

export default function PartnerLoginPage() {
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
        body: JSON.stringify({ email, password, role: "partner" }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Failed");
      toast.success("Logged in");
      router.push("/partner");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-lg">
      <div className="flex justify-center">
        <BrandLogo
          href="/"
          height={48}
          wordmarkClassName="font-display text-xl text-ink sm:text-2xl"
        />
      </div>
      <p className="mt-3 text-center text-xs uppercase tracking-[0.16em] text-ink-muted">
        Delivery partner
      </p>
      <h1 className="mt-2 text-center font-display text-2xl text-ink sm:text-3xl md:text-4xl">
        Sign in
      </h1>

      <div className="mt-8 border border-line bg-white p-6">
        <label className="text-sm font-medium" htmlFor="p-email">
          Email
        </label>
        <input
          id="p-email"
          type="email"
          className="input-field mt-1"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
        />
        <label className="mt-3 block text-sm font-medium" htmlFor="p-pass">
          Password
        </label>
        <PasswordInput
          id="p-pass"
          className="mt-1"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
        />
        <Link
          href="/forgot-password?from=partner"
          className="mt-3 block text-right text-xs text-leaf hover:underline"
        >
          Forgot password?
        </Link>
        <button
          type="button"
          className="btn btn-primary mt-6 w-full"
          disabled={loading || !email || password.length < 6}
          onClick={login}
        >
          {loading && (
            <Spinner size="sm" className="border-white/30 border-t-white" />
          )}
          {loading ? "Please wait…" : "Enter dashboard"}
        </button>
        <Link href="/" className="mt-6 block text-center text-xs text-ink-muted">
          ← Storefront
        </Link>
      </div>
    </div>
  );
}
