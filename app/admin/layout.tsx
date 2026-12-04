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
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (cancelled) return;

        const isAdmin = Boolean(data.ok && data.user?.role === "admin");

        if (isLogin) {
          if (isAdmin) {
            router.replace("/admin");
            return;
          }
          setReady(true);
          return;
        }

        if (!isAdmin) {
          router.replace("/admin/login");
          return;
        }
        setReady(true);
      } catch {
        if (cancelled) return;
        if (isLogin) setReady(true);
        else router.replace("/admin/login");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isLogin, pathname, router]);

  if (!ready) {
    return (
      <div className="admin-shell h-dvh">
        <PageLoader label="Checking access" />
      </div>
    );
  }

  if (isLogin) {
    return (
      <div className="overlay-scroll h-dvh overflow-x-hidden">{children}</div>
    );
  }

  return (
    <div className="admin-shell flex h-dvh flex-col overflow-hidden md:flex-row">
      <AdminNav />
      <div className="overlay-scroll min-h-0 min-w-0 flex-1 px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
        {children}
      </div>
    </div>
  );
}
