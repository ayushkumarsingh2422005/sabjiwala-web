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
  const [ready, setReady] = useState(false);
  const [name, setName] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (cancelled) return;

        const isPartner = Boolean(data.ok && data.user?.role === "partner");

        if (isLogin) {
          if (isPartner) {
            router.replace("/partner");
            return;
          }
          setReady(true);
          return;
        }

        if (!isPartner) {
          router.replace("/partner/login");
          return;
        }
        setName(data.user.name || data.user.email || "");
        setReady(true);
      } catch {
        if (cancelled) return;
        if (isLogin) setReady(true);
        else router.replace("/partner/login");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isLogin, pathname, router]);

  if (!ready) {
    return (
      <div className="partner-shell h-dvh">
        <PageLoader label="Checking access" />
      </div>
    );
  }

  if (isLogin) {
    return (
      <div className="partner-shell flex h-dvh items-center justify-center overflow-x-hidden px-4 py-8 sm:px-6">
        {children}
      </div>
    );
  }

  return (
    <div className="partner-shell flex h-dvh flex-col overflow-hidden">
      <PartnerNav displayName={name} />
      <main className="overlay-scroll min-h-0 w-full min-w-0 flex-1 px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
        {children}
      </main>
    </div>
  );
}
