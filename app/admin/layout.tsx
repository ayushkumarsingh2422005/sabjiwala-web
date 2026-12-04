import { Suspense } from "react";
import { AdminShell } from "@/app/admin/AdminShell";
import { PageLoader } from "@/components/ui/Spinner";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="admin-shell h-dvh">
          <PageLoader label="Loading" />
        </div>
      }
    >
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
