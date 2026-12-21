"use client";

export default function BrandLogo({
  theme = "light",
  showWordmark = true,
  size = "sm",
  onClick,
  ariaLabel = "Sarfraz Clothing Store home",
}) {
  const isDark = theme === "dark";
  const boxSize = size === "lg" ? "h-16 w-16" : "h-8 w-8";

  const content = (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`relative block ${boxSize} shrink-0 overflow-hidden bg-[#1e1e1e] ${
          isDark ? "border border-[#F5F2EB]/20" : "border border-[#0A0A0A]/15"
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/sarfraz-logo.png"
          alt="Sarfraz logo"
          draggable={false}
          className="h-full w-full scale-[1.12] select-none object-cover"
        />
      </span>
      {showWordmark && (
        <span
          className={`font-sans text-sm font-semibold tracking-[0.22em] uppercase ${
            isDark ? "text-[#F5F2EB]" : "text-[#0A0A0A]"
          }`}
        >
          Sarfraz<sup className="ml-0.5 text-[8px] font-normal">®</sup>
        </span>
      )}
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        className="cursor-pointer bg-transparent text-left transition-opacity duration-200 hover:opacity-75 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0A0A0A]"
      >
        {content}
      </button>
    );
  }

  return content;
}
