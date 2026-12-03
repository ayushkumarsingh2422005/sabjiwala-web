"use client";

import Link from "next/link";
import { useState } from "react";
import { formatInr } from "@/lib/mock-data";

type PayMethod =
  | "upi"
  | "card"
  | "netbanking"
  | "wallet"
  | "cod";

const methods: {
  id: PayMethod;
  title: string;
  hint: string;
}[] = [
  { id: "upi", title: "UPI", hint: "GPay, PhonePe, Paytm, BHIM" },
  { id: "card", title: "Credit / Debit card", hint: "Visa, Mastercard, RuPay" },
  { id: "netbanking", title: "Netbanking", hint: "All major banks" },
  { id: "wallet", title: "Wallets", hint: "Paytm, Amazon Pay & more" },
  { id: "cod", title: "Cash on Delivery", hint: "Pay when your partner arrives" },
];

export default function CheckoutPage() {
  const [method, setMethod] = useState<PayMethod>("upi");
  const items = 199;
  const delivery = 30;
  const codFee = method === "cod" ? 20 : 0;
  const total = items + delivery + codFee;

  return (
    <div className="w-full px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-5xl text-ink">Checkout</h1>
      <p className="mt-2 text-ink-muted">
        Delivery address + payment — COD or online (Razorpay)
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-8">
          <section>
            <h2 className="font-display text-2xl">Delivery address</h2>
            <div className="mt-4 grid max-w-xl gap-3">
              <input
                className="input-field"
                placeholder="Full name"
                defaultValue="Ananya Sharma"
              />
              <div className="flex max-w-[260px]">
                <span className="flex shrink-0 items-center border border-r-0 border-line bg-bg-deep px-2.5 text-sm text-ink-muted">
                  +91
                </span>
                <input
                  className="input-field min-w-0"
                  placeholder="Phone"
                  defaultValue="98765 43210"
                />
              </div>
              <textarea
                className="input-field min-h-28"
                placeholder="Address"
                defaultValue="12, Green Park, Near Metro, Indore 452001"
              />
              <input
                className="input-field"
                placeholder="Landmark (optional)"
              />
            </div>
          </section>

          <section>
            <h2 className="font-display text-2xl">Payment method</h2>
            <p className="mt-2 text-sm text-ink-muted">
              Online via Razorpay · or pay cash to the delivery partner
            </p>

            <div className="mt-4 max-w-xl space-y-2">
              {methods.map((m) => {
                const selected = method === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMethod(m.id)}
                    className={`flex w-full items-start gap-3 border px-4 py-3 text-left transition-colors ${
                      selected
                        ? "border-ink bg-ink text-white"
                        : "border-line bg-surface text-ink hover:border-ink"
                    }`}
                  >
                    <span
                      className={`mt-1 h-3.5 w-3.5 shrink-0 border ${
                        selected
                          ? "border-white bg-harvest"
                          : "border-ink bg-transparent"
                      }`}
                      aria-hidden
                    />
                    <span>
                      <span className="block text-sm font-semibold">
                        {m.title}
                      </span>
                      <span
                        className={`mt-0.5 block text-xs ${
                          selected ? "text-white/70" : "text-ink-muted"
                        }`}
                      >
                        {m.hint}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {method === "upi" && (
              <div className="mt-4 max-w-xl border border-line bg-surface p-4">
                <label className="text-sm font-medium" htmlFor="upi-id">
                  UPI ID
                </label>
                <input
                  id="upi-id"
                  className="input-field mt-2 max-w-xs"
                  placeholder="name@upi"
                />
              </div>
            )}

            {method === "card" && (
              <div className="mt-4 grid max-w-xl gap-3 border border-line bg-surface p-4">
                <input className="input-field" placeholder="Card number" />
                <div className="grid grid-cols-2 gap-3">
                  <input className="input-field" placeholder="MM / YY" />
                  <input className="input-field" placeholder="CVV" />
                </div>
                <input className="input-field" placeholder="Name on card" />
                <p className="text-xs text-ink-muted">
                  Card fields are UI mock — Razorpay checkout handles real cards.
                </p>
              </div>
            )}

            {method === "netbanking" && (
              <div className="mt-4 max-w-xl border border-line bg-surface p-4">
                <label className="text-sm font-medium" htmlFor="bank">
                  Select bank
                </label>
                <select id="bank" className="input-field mt-2">
                  <option>HDFC Bank</option>
                  <option>ICICI Bank</option>
                  <option>SBI</option>
                  <option>Axis Bank</option>
                  <option>Other banks…</option>
                </select>
              </div>
            )}

            {method === "cod" && (
              <p className="mt-4 max-w-xl text-sm text-ink-muted">
                Keep exact change ready. A small COD fee may apply. Order is
                confirmed when the partner delivers.
              </p>
            )}
          </section>
        </div>

        <aside className="h-fit border border-line bg-surface p-6">
          <h2 className="font-display text-2xl">Order summary</h2>
          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-muted">Items</dt>
              <dd>{formatInr(items)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">Delivery</dt>
              <dd>{formatInr(delivery)}</dd>
            </div>
            {codFee > 0 && (
              <div className="flex justify-between">
                <dt className="text-ink-muted">COD fee</dt>
                <dd>{formatInr(codFee)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
              <dt>{method === "cod" ? "Pay on delivery" : "Amount due"}</dt>
              <dd>{formatInr(total)}</dd>
            </div>
          </dl>
          <button type="button" className="btn btn-primary mt-8 w-full">
            {method === "cod" ? "Place COD order" : "Pay securely"}
          </button>
          <p className="mt-3 text-center text-xs text-ink-muted">
            {method === "cod"
              ? "No online charge now · partner collects cash"
              : "Powered by Razorpay · UPI / card / netbanking / wallets"}
          </p>
          <Link href="/orders" className="btn btn-ghost mt-3 w-full text-sm">
            Skip to orders (preview)
          </Link>
        </aside>
      </div>
    </div>
  );
}
