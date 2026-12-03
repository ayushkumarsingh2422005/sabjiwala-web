"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("9999999999");
  const [password, setPassword] = useState("admin123");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"creds" | "otp">("creds");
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
        body: JSON.stringify({ phone, role: "admin" }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Failed");
      setHint(data.demoOtp ? `Mock OTP ${data.demoOtp}` : "OTP sent");
      setStep("otp");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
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
        body: JSON.stringify({
          phone,
          code: otp,
          role: "admin",
          password,
        }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Invalid login");
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-shell flex min-h-full items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm border border-line bg-white p-6">
        <p className="text-xs uppercase tracking-[0.14em] text-ink-muted">
          Admin
        </p>
        <h1 className="mt-2 font-display text-3xl text-ink">Sign in</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Phone + password + OTP · seed defaults in `.env.local`
        </p>

        {step === "creds" ? (
          <div className="mt-6 space-y-3">
            <div>
              <label className="text-sm font-medium" htmlFor="a-phone">
                Phone
              </label>
              <input
                id="a-phone"
                className="input-field mt-1 max-w-[240px]"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                maxLength={10}
              />
            </div>
            <div>
              <label className="text-sm font-medium" htmlFor="a-pass">
                Password
              </label>
              <input
                id="a-pass"
                type="password"
                className="input-field mt-1 max-w-[240px]"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error && <p className="text-sm text-danger">{error}</p>}
            <button
              type="button"
              className="btn btn-primary w-full"
              disabled={loading}
              onClick={sendOtp}
            >
              {loading ? "Sending…" : "Continue → OTP"}
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            <label className="text-sm font-medium" htmlFor="a-otp">
              OTP
            </label>
            <input
              id="a-otp"
              className="input-field max-w-[180px] tracking-[0.3em]"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              maxLength={6}
            />
            {hint && <p className="text-xs text-leaf">{hint}</p>}
            {error && <p className="text-sm text-danger">{error}</p>}
            <button
              type="button"
              className="btn btn-primary w-full"
              disabled={loading}
              onClick={verify}
            >
              {loading ? "Verifying…" : "Enter admin"}
            </button>
            <button
              type="button"
              className="w-full text-sm text-ink-muted"
              onClick={() => setStep("creds")}
            >
              Back
            </button>
          </div>
        )}

        <Link href="/" className="mt-6 block text-center text-xs text-ink-muted">
          ← Storefront
        </Link>
      </div>
    </div>
  );
}
