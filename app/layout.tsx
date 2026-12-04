import type { Metadata } from "next";
import { Fraunces, Karla } from "next/font/google";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
});

const karla = Karla({
  variable: "--font-karla",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Nakai Organic — Vegetables & seeds",
    template: "%s · Nakai Organic",
  },
  description:
    "Fresh organic vegetables and garden seeds from Nakai Organic. Shop at nakaiseed.com.",
  icons: {
    icon: [{ url: "/favicon.png", type: "image/png" }],
    apple: [{ url: "/apple-icon.png", type: "image/png" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${karla.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        className="flex h-full flex-col overflow-hidden font-sans"
        suppressHydrationWarning
      >
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
