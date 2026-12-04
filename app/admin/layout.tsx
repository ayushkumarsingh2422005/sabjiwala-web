"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AdminNav } from "@/components/admin/AdminNav";
import { PageLoader } from "@/components/ui/Spinner";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const isLogin = pathname === "/admin/login";
  const [ready, setReady] = useState(isLogin);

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
        if (!data.ok || data.user?.role !== "admin") {
          router.replace("/admin/login");
          return;
        }
        setReady(true);
      } catch {
        if (!cancelled) router.replace("/admin/login");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isLogin, pathname, router]);

  if (isLogin) {
    return (
      <div className="overlay-scroll h-dvh overflow-x-hidden">{children}</div>
    );
  }

  if (!ready) {
    return (
      <div className="admin-shell h-dvh">
        <PageLoader label="Checking access" />
      </div>
    );
  }

  return (
    <div className="admin-shell flex h-dvh flex-col overflow-hidden md:flex-row">
      <AdminNav />
      <div className="overlay-scroll min-h-0 flex-1 px-4 py-8 sm:px-8">
        {children}
      </div>
    </div>
  );
}
