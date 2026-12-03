"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hint, setHint] = useState("");

  async function sendOtp() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ phone, role: "customer" }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Failed to send OTP");
      setHint(
        data.demoOtp
          ? `Mock mode — use OTP ${data.demoOtp}`
          : "OTP sent. Check your messages / Brevo.",
      );
      setStep("otp");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  }

  async function verify() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ phone, code: otp, role: "customer" }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Invalid OTP");
      router.push("/orders");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[70vh] w-full flex-col items-center justify-center px-4 py-16 sm:px-6">
      <div className="w-full max-w-sm">
        <p className="text-xs uppercase tracking-[0.16em] text-ink-muted">
          Customer access
        </p>
        <h1 className="mt-2 font-display text-5xl text-ink">Login</h1>
        <p className="mt-3 text-sm text-ink-muted">
          Sign in with phone OTP. Brevo mock uses code{" "}
          <strong>123456</strong> until you add real keys.
        </p>

        <div className="mt-8 border border-line bg-surface p-5 sm:p-6">
          {step === "phone" ? (
            <>
              <label className="text-sm font-medium" htmlFor="phone">
                Phone number
              </label>
              <div className="mt-2 flex max-w-[240px]">
                <span className="flex shrink-0 items-center border border-r-0 border-line bg-bg-deep px-2.5 text-sm text-ink-muted">
                  +91
                </span>
                <input
                  id="phone"
                  className="input-field min-w-0"
                  placeholder="98765 43210"
                  inputMode="numeric"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                />
              </div>
              {error && <p className="mt-3 text-sm text-danger">{error}</p>}
              <button
                type="button"
                className="btn btn-primary mt-6 w-full disabled:opacity-60"
                disabled={loading || phone.length < 10}
                onClick={sendOtp}
              >
                {loading ? "Sending…" : "Send OTP"}
              </button>
            </>
          ) : (
            <>
              <p className="text-sm text-ink-muted">+91 {phone}</p>
              <label className="mt-4 block text-sm font-medium" htmlFor="otp">
                Enter 6-digit OTP
              </label>
              <input
                id="otp"
                className="input-field mt-2 max-w-[180px] tracking-[0.35em]"
                placeholder="••••••"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              />
              {hint && <p className="mt-2 text-xs text-leaf">{hint}</p>}
              {error && <p className="mt-2 text-sm text-danger">{error}</p>}
              <button
                type="button"
                className="btn btn-primary mt-6 w-full disabled:opacity-60"
                disabled={loading || otp.length < 4}
                onClick={verify}
              >
                {loading ? "Verifying…" : "Verify & continue"}
              </button>
              <button
                type="button"
                className="mt-3 w-full text-sm text-ink-muted hover:text-ink"
                onClick={() => {
                  setStep("phone");
                  setOtp("");
                  setError("");
                }}
              >
                Change number
              </button>
            </>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-ink-muted">
          Needs MongoDB running ·{" "}
          <Link href="/api/health" className="underline">
            /api/health
          </Link>
        </p>
      </div>
    </div>
  );
}
