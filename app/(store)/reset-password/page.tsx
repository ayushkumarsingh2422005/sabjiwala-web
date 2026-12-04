"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { PageLoader, Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";

function loginForRole(role?: string) {
  if (role === "admin") return "/admin/login";
  if (role === "partner") return "/partner/login";
  return "/login";
}

function ResetPasswordForm() {
  const router = useRouter();
  const toast = useToast();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (password !== confirm) {
      toast.warning("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Failed");
      toast.success(data.message || "Password updated");
      router.push(loginForRole(data.role));
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4">
        <p className="text-sm text-danger">Missing reset token.</p>
        <Link href="/forgot-password" className="mt-4 text-sm text-leaf underline">
          Request a new link
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-[70vh] w-full flex-col items-center justify-center px-4 py-16 sm:px-6">
      <div className="w-full max-w-sm">
        <BrandLogo
          href="/"
          height={40}
          wordmarkClassName="font-display text-xl text-ink"
        />
        <p className="mt-3 text-xs uppercase tracking-[0.16em] text-ink-muted">
          Account
        </p>
        <h1 className="mt-2 font-display text-3xl text-ink sm:text-4xl md:text-5xl">New password</h1>

        <div className="mt-8 border border-line bg-surface p-5 sm:p-6">
          <label className="text-sm font-medium" htmlFor="np">
            New password
          </label>
          <PasswordInput
            id="np"
            className="mt-1"
            value={password}
            onChange={setPassword}
            placeholder="Min 6 characters"
            autoComplete="new-password"
          />
          <label className="mt-3 block text-sm font-medium" htmlFor="npc">
            Confirm password
          </label>
          <PasswordInput
            id="npc"
            className="mt-1"
            value={confirm}
            onChange={setConfirm}
            placeholder="Repeat password"
            autoComplete="new-password"
          />
          <button
            type="button"
            className="btn btn-primary mt-6 w-full disabled:opacity-60"
            disabled={loading || password.length < 6 || confirm.length < 6}
            onClick={submit}
          >
            {loading && (
              <Spinner size="sm" className="border-white/30 border-t-white" />
            )}
            {loading ? "Updating…" : "Update password"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
