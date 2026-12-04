"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { PageLoader, Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";

function loginHref(from: string | null) {
  if (from === "admin") return "/admin/login";
  if (from === "partner") return "/partner/login";
  return "/login";
}

function ForgotPasswordForm() {
  const toast = useToast();
  const searchParams = useSearchParams();
  const from = searchParams.get("from");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit() {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Failed");
      setSent(true);
      toast.success(data.message || "Check your email for a reset link");
      if (data.resetUrl) {
        // Dev/mock mail: surface the link so reset can be tested locally.
        console.info("Password reset URL:", data.resetUrl);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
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
        <h1 className="mt-2 font-display text-3xl text-ink sm:text-4xl md:text-5xl">Reset password</h1>

        <div className="mt-8 border border-line bg-surface p-5 sm:p-6">
          {sent ? (
            <div className="space-y-4 text-sm text-ink-muted">
              <p>
                If an account exists for <strong className="text-ink">{email}</strong>,
                a reset link is on its way. Check your inbox (and spam).
              </p>
              <Link
                href={loginHref(from)}
                className="btn btn-primary inline-flex w-full justify-center"
              >
                Back to login
              </Link>
            </div>
          ) : (
            <>
              <label className="text-sm font-medium" htmlFor="fp-email">
                Email
              </label>
              <input
                id="fp-email"
                type="email"
                className="input-field mt-1"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                autoComplete="email"
              />
              <button
                type="button"
                className="btn btn-primary mt-6 w-full disabled:opacity-60"
                disabled={loading || !email}
                onClick={submit}
              >
                {loading && (
                  <Spinner
                    size="sm"
                    className="border-white/30 border-t-white"
                  />
                )}
                {loading ? "Sending…" : "Send reset link"}
              </button>
              <Link
                href={loginHref(from)}
                className="mt-4 block text-center text-xs text-ink-muted hover:text-ink"
              >
                ← Back to login
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <ForgotPasswordForm />
    </Suspense>
  );
}
