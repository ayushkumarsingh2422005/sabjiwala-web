"use client";

import Image from "next/image";

const ADMIN_PHONE =
  process.env.NEXT_PUBLIC_SUPPORT_PHONE ||
  process.env.NEXT_PUBLIC_ADMIN_PHONE ||
  "9999999999";
const SUPPORT_EMAIL =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "hello@nakaiseed.com";

function formatPhone(phone: string) {
  const digits = phone.replace(/\D/g, "").slice(-10);
  if (digits.length !== 10) return phone;
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
}

export function TopStrip({ hidden = false }: { hidden?: boolean }) {
  const displayPhone = formatPhone(ADMIN_PHONE);

  return (
    <div
      className={`w-full shrink-0 overflow-hidden border-b border-line bg-[#1a1520] text-[#ece6f2] transition-[max-height,opacity,border-color] duration-300 ease-out ${
        hidden
          ? "max-h-0 border-transparent opacity-0"
          : "max-h-10 opacity-100"
      }`}
      aria-hidden={hidden}
    >
      <div className="flex h-9 w-full items-center justify-between gap-2 px-3 text-xs sm:gap-3 sm:px-6 sm:text-[0.8rem] lg:px-8">
        <a
          href="https://digicraft.one"
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-w-0 items-center gap-1.5 transition-opacity hover:opacity-90 sm:gap-2"
          tabIndex={hidden ? -1 : 0}
        >
          <Image
            src="/digicraft-logo.png"
            alt="Digicraft"
            width={22}
            height={22}
            className="h-[22px] w-[22px] shrink-0 object-contain"
          />
          <span className="truncate tracking-wide">
            <span className="hidden sm:inline">powered by </span>
            <span className="font-semibold text-[#e8a0ff]">
              <span className="md:hidden">DigiCraft</span>
              <span className="hidden md:inline">
                DigiCraft Innovation Pvt. Ltd.
              </span>
            </span>
          </span>
        </a>

        <div className="flex shrink-0 items-center gap-2 sm:gap-5">
          <a
            href={`tel:+91${ADMIN_PHONE.replace(/\D/g, "").slice(-10)}`}
            className="flex items-center gap-1 transition-opacity hover:opacity-90 sm:gap-1.5"
            tabIndex={hidden ? -1 : 0}
          >
            <span className="hidden text-[#b9a8c9] sm:inline">Call</span>
            <span className="font-medium">{displayPhone}</span>
          </a>
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="hidden truncate text-[#d5c6e4] transition-opacity hover:opacity-90 md:inline"
            tabIndex={hidden ? -1 : 0}
          >
            {SUPPORT_EMAIL}
          </a>
        </div>
      </div>
    </div>
  );
}
