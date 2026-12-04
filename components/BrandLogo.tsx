import Image from "next/image";
import Link from "next/link";

/** Native logo canvas — never stretch or crop */
export const LOGO_ASPECT = 1024 / 667;

type BrandLogoProps = {
  href?: string | null;
  /** Rendered height in px; width follows aspect ratio */
  height?: number;
  showWordmark?: boolean;
  wordmarkClassName?: string;
  className?: string;
  priority?: boolean;
  /** Accessible label when wordmark is hidden */
  label?: string;
};

export function BrandLogo({
  href = "/",
  height = 36,
  showWordmark = true,
  wordmarkClassName = "font-display text-lg tracking-tight text-ink sm:text-xl",
  className = "",
  priority = false,
  label = "Nakai Organic",
}: BrandLogoProps) {
  const width = Math.round(height * LOGO_ASPECT);

  const content = (
    <span
      className={`inline-flex min-w-0 items-center gap-2 ${className}`}
    >
      <Image
        src="/logo-mark.png"
        alt={showWordmark ? "" : label}
        width={width}
        height={height}
        priority={priority}
        className="shrink-0 object-contain"
        style={{ width, height, maxWidth: "100%" }}
        sizes={`${width}px`}
      />
      {showWordmark ? (
        <span className={`min-w-0 truncate ${wordmarkClassName}`}>{label}</span>
      ) : null}
    </span>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="inline-flex min-w-0 outline-none focus-visible:ring-2 focus-visible:ring-leaf"
        aria-label={label}
      >
        {content}
      </Link>
    );
  }

  return content;
}
