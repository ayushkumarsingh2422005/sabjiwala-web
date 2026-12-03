"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function PartnerLoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("9811122233");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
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
        body: JSON.stringify({ phone, role: "partner" }),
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
          role: "partner",
          name: "Vikram Singh",
        }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Invalid OTP");
      router.push("/partner");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[70vh] flex-col justify-center">
      <p className="text-xs uppercase tracking-[0.16em] text-ink-muted">
        Delivery partner
      </p>
      <h1 className="mt-2 font-display text-4xl text-ink">Sign in</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Phone OTP · mock code <strong>123456</strong>
      </p>
      <div className="mt-8 max-w-sm border border-line bg-white p-6">
        {step === "phone" ? (
          <>
            <label className="text-sm font-medium" htmlFor="p-phone">
              Phone
            </label>
            <div className="mt-2 flex max-w-[240px]">
              <span className="flex items-center border border-r-0 border-line bg-bg-deep px-2.5 text-sm text-ink-muted">
                +91
              </span>
              <input
                id="p-phone"
                className="input-field min-w-0"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                maxLength={10}
              />
            </div>
            {error && <p className="mt-2 text-sm text-danger">{error}</p>}
            <button
              type="button"
              className="btn btn-primary mt-6 w-full"
              disabled={loading}
              onClick={sendOtp}
            >
              {loading ? "Sending…" : "Send OTP"}
            </button>
          </>
        ) : (
          <>
            <label className="text-sm font-medium" htmlFor="p-otp">
              OTP
            </label>
            <input
              id="p-otp"
              className="input-field mt-2 max-w-[180px] tracking-[0.3em]"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              maxLength={6}
            />
            {hint && <p className="mt-2 text-xs text-leaf">{hint}</p>}
            {error && <p className="mt-2 text-sm text-danger">{error}</p>}
            <button
              type="button"
              className="btn btn-primary mt-6 w-full"
              disabled={loading}
              onClick={verify}
            >
              {loading ? "Verifying…" : "Enter dashboard"}
            </button>
            <button
              type="button"
              className="mt-3 w-full text-sm text-ink-muted"
              onClick={() => setStep("phone")}
            >
              Change number
            </button>
          </>
        )}
        <Link href="/" className="mt-4 block text-center text-xs text-ink-muted">
          ← Storefront
        </Link>
      </div>
    </div>
  );
}
