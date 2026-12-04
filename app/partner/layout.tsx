"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PartnerNav } from "@/components/partner/PartnerNav";
import { PageLoader } from "@/components/ui/Spinner";

export default function PartnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const isLogin = pathname === "/partner/login";
  const [ready, setReady] = useState(isLogin);
  const [name, setName] = useState("");

  useEffect(() => {
    if (isLogin) {
      setReady(true);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (cancelled) return;
        if (!data.ok || data.user?.role !== "partner") {
          router.replace("/partner/login");
          return;
        }
        setName(data.user.name || data.user.email || "");
        setReady(true);
      } catch {
        if (!cancelled) router.replace("/partner/login");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isLogin, pathname, router]);

  if (isLogin) {
    return (
      <div className="partner-shell overlay-scroll h-dvh overflow-x-hidden px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="partner-shell h-dvh">
        <PageLoader label="Checking access" />
      </div>
    );
  }

  return (
    <div className="partner-shell flex h-dvh flex-col overflow-hidden">
      <PartnerNav displayName={name} />
      <main className="overlay-scroll min-h-0 w-full flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
