"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { PageLoader, Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";

function LoginForm() {
  const router = useRouter();
  const toast = useToast();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<"login" | "register">(
    searchParams.get("mode") === "register" ? "register" : "login",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMode(searchParams.get("mode") === "register" ? "register" : "login");
  }, [searchParams]);

  async function submit() {
    setLoading(true);
    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          name: mode === "register" ? name : undefined,
          role: "customer",
        }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message || "Failed");
      toast.success(mode === "login" ? "Logged in" : "Account created");
      const next = searchParams.get("next");
      const safeNext =
        next && next.startsWith("/") && !next.startsWith("//")
          ? next
          : "/orders";
      router.push(safeNext);
      router.refresh();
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
          height={44}
          wordmarkClassName="font-display text-xl text-ink sm:text-2xl"
        />
        <p className="mt-3 text-xs uppercase tracking-[0.16em] text-ink-muted">
          Customer access
        </p>
        <h1 className="mt-2 font-display text-3xl text-ink sm:text-4xl md:text-5xl">
          {mode === "login" ? "Login" : "Create account"}
        </h1>

        <div className="mt-8 border border-line bg-surface p-5 sm:p-6">
          <div className="mb-5 flex border border-line">
            <button
              type="button"
              className={`flex-1 py-2 text-sm ${
                mode === "login" ? "bg-ink text-white" : "bg-surface text-ink-muted"
              }`}
              onClick={() => setMode("login")}
            >
              Login
            </button>
            <button
              type="button"
              className={`flex-1 py-2 text-sm ${
                mode === "register"
                  ? "bg-ink text-white"
                  : "bg-surface text-ink-muted"
              }`}
              onClick={() => setMode("register")}
            >
              Register
            </button>
          </div>

          {mode === "register" && (
            <>
              <label className="text-sm font-medium" htmlFor="name">
                Name
              </label>
              <input
                id="name"
                className="input-field mt-1 mb-3"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
            </>
          )}

          <label className="text-sm font-medium" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            className="input-field mt-1"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com"
            autoComplete="email"
          />

          <label className="mt-3 block text-sm font-medium" htmlFor="password">
            Password
          </label>
          <PasswordInput
            id="password"
            className="mt-1"
            value={password}
            onChange={setPassword}
            placeholder="Min 6 characters"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
          />

          {mode === "login" && (
            <Link
              href="/forgot-password"
              className="mt-3 block text-right text-xs text-leaf hover:underline"
            >
              Forgot password?
            </Link>
          )}

          <button
            type="button"
            className="btn btn-primary mt-6 w-full disabled:opacity-60"
            disabled={loading || !email || password.length < 6}
            onClick={submit}
          >
            {loading && (
              <Spinner size="sm" className="border-white/30 border-t-white" />
            )}
            {loading
              ? "Please wait…"
              : mode === "login"
                ? "Login"
                : "Create account"}
          </button>

          <p className="mt-5 text-center text-xs text-ink-muted">
            Delivery partner?{" "}
            <Link href="/partner/login" className="text-leaf underline">
              Partner login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <LoginForm />
    </Suspense>
  );
}
