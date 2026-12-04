"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { IconType } from "react-icons";
import { FiCreditCard, FiSmartphone } from "react-icons/fi";
import { LuWallet } from "react-icons/lu";
import { MdAccountBalance, MdPayments } from "react-icons/md";
import { useCart } from "@/components/store/CartProvider";
import { PageLoader, Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import { formatInr } from "@/lib/money";
import { openRazorpayCheckout } from "@/lib/razorpay-client";

type PayMethod = "upi" | "card" | "netbanking" | "wallet" | "cod";

const methods: {
  id: PayMethod;
  title: string;
  hint: string;
  icon: IconType;
}[] = [
  {
    id: "upi",
    title: "UPI",
    hint: "GPay, PhonePe, BHIM",
    icon: FiSmartphone,
  },
  {
    id: "card",
    title: "Card",
    hint: "Visa, Mastercard, RuPay",
    icon: FiCreditCard,
  },
  {
    id: "netbanking",
    title: "Netbanking",
    hint: "All major banks",
    icon: MdAccountBalance,
  },
  {
    id: "wallet",
    title: "Wallets",
    hint: "Paytm, Amazon Pay",
    icon: LuWallet,
  },
  {
    id: "cod",
    title: "Cash on delivery",
    hint: "Pay the partner",
    icon: MdPayments,
  },
];

type CartPayload = {
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  codFee: number;
  minOrder: number;
  meetsMinOrder: boolean;
  items: unknown[];
};

export default function CheckoutPage() {
  const router = useRouter();
  const toast = useToast();
  const { refresh } = useCart();
  const [method, setMethod] = useState<PayMethod>("upi");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [unauthorized, setUnauthorized] = useState(false);
  const [cart, setCart] = useState<CartPayload | null>(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [landmark, setLandmark] = useState("");
  const [city, setCity] = useState("Indore");
  const [pincode, setPincode] = useState("");

  const load = useCallback(async () => {
    try {
      const [cartRes, profileRes] = await Promise.all([
        fetch("/api/cart"),
        fetch("/api/account/profile"),
      ]);

      if (cartRes.status === 401 || profileRes.status === 401) {
        setUnauthorized(true);
        return;
      }

      const cartData = await cartRes.json();
      const profileData = await profileRes.json();

      if (!cartData.ok) {
        toast.error(cartData.message || "Could not load cart");
        return;
      }
      setCart(cartData.cart);

      if (profileData.ok && profileData.user) {
        const u = profileData.user;
        setFullName(u.name || "");
        setPhone((u.phone || "").replace(/\D/g, "").slice(0, 10));
        setLine1(u.addressLine1 || "");
        setLandmark(u.addressLine2 || "");
        setCity(u.city || "Indore");
        setPincode(u.pincode || "");
      }
    } catch {
      toast.error("Could not load checkout");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const codFee = method === "cod" && cart ? cart.codFee : 0;
  const items = cart?.subtotal || 0;
  const delivery = cart?.deliveryFee || 0;
  const total = items + delivery + codFee;

  async function placeOrder() {
    if (submitting) return;
    if (!cart?.items.length) {
      toast.error("Your cart is empty");
      return;
    }
    if (!cart.meetsMinOrder) {
      toast.error(`Minimum order is ${formatInr(cart.minOrder)}`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          paymentMethod: method,
          saveAddress: true,
          address: {
            fullName,
            phone,
            line1,
            landmark,
            city,
            pincode,
          },
        }),
      });
      const data = await res.json();
      if (!data.ok) {
        toast.error(data.message || "Checkout failed");
        return;
      }

      if (data.mode === "cod") {
        await refresh();
        toast.success(`Order ${data.order.orderNumber} placed`);
        router.push("/orders");
        return;
      }

      const payment = await openRazorpayCheckout({
        ...data.razorpay,
        method: method === "cod" ? undefined : method,
      });
      if (!payment) {
        toast.warning("Payment cancelled");
        return;
      }

      const verifyRes = await fetch("/api/orders/verify-payment", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          orderId: data.order.id,
          razorpayOrderId: payment.razorpay_order_id,
          razorpayPaymentId: payment.razorpay_payment_id,
          razorpaySignature: payment.razorpay_signature,
        }),
      });
      const verifyData = await verifyRes.json();
      if (!verifyData.ok) {
        toast.error(verifyData.message || "Payment verification failed");
        return;
      }

      await refresh();
      toast.success(`Order ${verifyData.order.orderNumber} paid`);
      router.push("/orders");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <PageLoader label="Loading checkout" />;

  if (unauthorized) {
    return (
      <div className="w-full px-3 py-8 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl text-ink sm:text-4xl">Checkout</h1>
        <p className="mt-2 text-sm text-ink-muted">Log in to complete your order.</p>
        <Link href="/login?next=/checkout" className="btn btn-primary mt-6">
          Log in
        </Link>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="w-full px-3 py-8 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl text-ink sm:text-4xl">Checkout</h1>
        <p className="mt-2 text-sm text-ink-muted">Your cart is empty.</p>
        <Link href="/shop" className="btn btn-primary mt-6">
          Browse shop
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl text-ink sm:text-3xl">
            Checkout
          </h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            {cart.itemCount} item{cart.itemCount === 1 ? "" : "s"} · address &
            pay
          </p>
        </div>
        <Link href="/cart" className="text-sm text-leaf hover:underline">
          ← Edit cart
        </Link>
      </div>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[1fr_20rem] xl:grid-cols-[1fr_22rem]">
        <div className="min-w-0 space-y-4">
          <section className="border border-line bg-surface p-3 sm:p-4">
            <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-ink-muted">
              Delivery address
            </h2>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              <input
                className="input-field sm:col-span-1"
                placeholder="Full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
              />
              <div className="flex">
                <span className="flex shrink-0 items-center border border-r-0 border-line bg-bg-deep px-2.5 text-sm text-ink-muted">
                  +91
                </span>
                <input
                  className="input-field min-w-0"
                  placeholder="Phone"
                  value={phone}
                  inputMode="numeric"
                  autoComplete="tel"
                  onChange={(e) =>
                    setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                  }
                />
              </div>
              <textarea
                className="input-field min-h-[4.5rem] sm:col-span-2"
                placeholder="Address"
                value={line1}
                autoComplete="street-address"
                onChange={(e) => setLine1(e.target.value)}
              />
              <input
                className="input-field sm:col-span-2"
                placeholder="Landmark (optional)"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
              />
              <input
                className="input-field"
                placeholder="City"
                value={city}
                autoComplete="address-level2"
                onChange={(e) => setCity(e.target.value)}
              />
              <input
                className="input-field"
                placeholder="Pincode"
                value={pincode}
                inputMode="numeric"
                autoComplete="postal-code"
                onChange={(e) =>
                  setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
              />
            </div>
          </section>

          <section className="border border-line bg-surface p-3 sm:p-4">
            <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-ink-muted">
              Payment
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {methods.map((m) => {
                const selected = method === m.id;
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMethod(m.id)}
                    className={`flex flex-col items-start gap-1.5 border px-3 py-2.5 text-left transition-colors ${
                      selected
                        ? "border-ink bg-ink text-white"
                        : "border-line bg-white text-ink hover:border-ink"
                    } ${m.id === "cod" ? "sm:col-span-1" : ""}`}
                  >
                    <Icon
                      size={18}
                      className={selected ? "text-harvest" : "text-leaf"}
                      aria-hidden
                    />
                    <span className="text-sm font-semibold leading-tight">
                      {m.title}
                    </span>
                    <span
                      className={`text-[0.7rem] leading-snug ${
                        selected ? "text-white/65" : "text-ink-muted"
                      }`}
                    >
                      {m.hint}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2.5 text-xs text-ink-muted">
              {method === "cod"
                ? "Keep exact change ready. A small COD fee may apply."
                : "You'll finish on Razorpay's secure checkout."}
            </p>
          </section>

          {/* Mobile order actions — summary sits below on small screens */}
          <div className="border border-line bg-surface p-3 lg:hidden">
            <SummaryBlock
              items={items}
              delivery={delivery}
              codFee={codFee}
              total={total}
              method={method}
              meetsMinOrder={cart.meetsMinOrder}
              minOrder={cart.minOrder}
              submitting={submitting}
              onPlace={() => void placeOrder()}
            />
          </div>
        </div>

        <aside className="hidden h-fit border border-line bg-surface p-4 lg:sticky lg:top-4 lg:block">
          <SummaryBlock
            items={items}
            delivery={delivery}
            codFee={codFee}
            total={total}
            method={method}
            meetsMinOrder={cart.meetsMinOrder}
            minOrder={cart.minOrder}
            submitting={submitting}
            onPlace={() => void placeOrder()}
          />
        </aside>
      </div>
    </div>
  );
}

function SummaryBlock({
  items,
  delivery,
  codFee,
  total,
  method,
  meetsMinOrder,
  minOrder,
  submitting,
  onPlace,
}: {
  items: number;
  delivery: number;
  codFee: number;
  total: number;
  method: PayMethod;
  meetsMinOrder: boolean;
  minOrder: number;
  submitting: boolean;
  onPlace: () => void;
}) {
  return (
    <>
      <h2 className="font-display text-xl">Order summary</h2>
      <dl className="mt-3 space-y-2 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-ink-muted">Items</dt>
          <dd>{formatInr(items)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-ink-muted">Delivery</dt>
          <dd>{formatInr(delivery)}</dd>
        </div>
        {codFee > 0 && (
          <div className="flex justify-between gap-3">
            <dt className="text-ink-muted">COD fee</dt>
            <dd>{formatInr(codFee)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-3 border-t border-line pt-2 text-base font-semibold">
          <dt>{method === "cod" ? "Pay on delivery" : "Amount due"}</dt>
          <dd>{formatInr(total)}</dd>
        </div>
      </dl>
      {!meetsMinOrder && (
        <p className="mt-3 text-sm text-[#a33b2c]">
          Minimum order is {formatInr(minOrder)}.
        </p>
      )}
      <button
        type="button"
        className="btn btn-primary mt-4 flex w-full items-center justify-center gap-2"
        disabled={submitting || !meetsMinOrder}
        onClick={onPlace}
      >
        {submitting ? (
          <Spinner size="sm" className="border-white/30 border-t-white" />
        ) : method === "cod" ? (
          "Place COD order"
        ) : (
          "Pay securely"
        )}
      </button>
      <p className="mt-2 text-center text-[0.7rem] text-ink-muted">
        {method === "cod"
          ? "Partner collects cash on delivery"
          : "Powered by Razorpay"}
      </p>
    </>
  );
}
