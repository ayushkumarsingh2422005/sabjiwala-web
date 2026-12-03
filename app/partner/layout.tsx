import { PartnerNav } from "@/components/partner/PartnerNav";

export default function PartnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="partner-shell flex h-dvh flex-col overflow-hidden">
      <PartnerNav />
      <main className="overlay-scroll min-h-0 w-full flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
