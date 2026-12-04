import { Suspense } from "react";
import { PartnerShell } from "@/app/partner/PartnerShell";
import { PageLoader } from "@/components/ui/Spinner";

export default function PartnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="partner-shell h-dvh">
          <PageLoader label="Loading" />
        </div>
      }
    >
      <PartnerShell>{children}</PartnerShell>
    </Suspense>
  );
}
