declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (response: unknown) => void) => void;
    };
  }
}

export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(false);
      return;
    }
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export type RazorpayPayMethod = "upi" | "card" | "netbanking" | "wallet";

export type RazorpayCheckoutOpts = {
  key: string;
  orderId: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  prefill: {
    name?: string;
    email?: string;
    contact?: string;
  };
  /** Opens Razorpay showing only this method */
  method?: RazorpayPayMethod;
};

const METHOD_LABEL: Record<RazorpayPayMethod, string> = {
  upi: "Pay using UPI",
  card: "Pay using Card",
  netbanking: "Pay using Netbanking",
  wallet: "Pay using Wallet",
};

function displayConfig(method?: RazorpayPayMethod) {
  if (!method) return undefined;
  return {
    display: {
      blocks: {
        preferred: {
          name: METHOD_LABEL[method],
          instruments: [{ method }],
        },
      },
      sequence: ["block.preferred"],
      preferences: {
        show_default_blocks: false,
      },
    },
  };
}

export async function openRazorpayCheckout(
  opts: RazorpayCheckoutOpts,
): Promise<{
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
} | null> {
  const ok = await loadRazorpayScript();
  if (!ok || !window.Razorpay) {
    throw new Error("Could not load Razorpay checkout");
  }

  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay!({
      key: opts.key,
      amount: opts.amount,
      currency: opts.currency,
      name: opts.name,
      description: opts.description,
      order_id: opts.orderId,
      prefill: opts.prefill,
      theme: { color: "#1f5c3d" },
      config: displayConfig(opts.method),
      handler: (response: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => {
        resolve(response);
      },
      modal: {
        ondismiss: () => resolve(null),
      },
    });

    rzp.on("payment.failed", () => {
      reject(new Error("Payment failed. Please try again."));
    });

    rzp.open();
  });
}
