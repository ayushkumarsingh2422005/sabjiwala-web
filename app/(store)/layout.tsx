import { Suspense } from "react";
import { StoreChrome } from "@/components/store/StoreChrome";

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={null}>
      <StoreChrome>{children}</StoreChrome>
    </Suspense>
  );
}
