"use client";

import { usePathname } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isLogin = pathname === "/admin/login";

  if (isLogin) {
    return (
      <div className="overlay-scroll h-dvh overflow-x-hidden">{children}</div>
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
