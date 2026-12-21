"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { X } from "lucide-react";

const LEVEL_STYLES = {
  in_stock: "bg-[#0A0A0A] text-[#F5F2EB]",
  low_stock: "bg-[#7BFF00] text-[#0A0A0A]",
  critical: "bg-[#0A0A0A] text-[#7BFF00]",
};

export default function AvailabilityPanel({ product, onClose }) {
  const backdropRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    if (!product) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (prefersReduced) {
        gsap.set(backdropRef.current, { opacity: 1 });
        gsap.set(panelRef.current, { opacity: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.28, ease: "power2.out" }
      );
      gsap.fromTo(
        panelRef.current,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.42, ease: "power3.out" }
      );
    });

    const handleKey = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        handleClose();
      }
    };

    window.addEventListener("keydown", handleKey, true);
    return () => {
      window.removeEventListener("keydown", handleKey, true);
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id]);

  const handleClose = () => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      onClose();
      return;
    }

    const tl = gsap.timeline({ onComplete: onClose });
    tl.to(panelRef.current, {
      opacity: 0,
      y: 16,
      duration: 0.22,
      ease: "power2.in",
    }).to(
      backdropRef.current,
      { opacity: 0, duration: 0.18, ease: "power2.in" },
      "<"
    );
  };

  if (!product) return null;

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[#0A0A0A]/35 px-0 pb-9 backdrop-blur-[2px] sm:items-center sm:px-6 sm:pb-9"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="availability-title"
    >
      <div
        ref={panelRef}
        className="w-full max-w-md border border-[#0A0A0A]/15 bg-[#F5F2EB] p-6 text-[#0A0A0A] sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#0A0A0A]/12 pb-5">
          <div>
            <p className="font-mono text-[10px] tracking-[0.2em] text-[#0A0A0A]/55 uppercase">
              {product.sku} · {product.category}
            </p>
            <h2
              id="availability-title"
              className="mt-1.5 text-xl font-medium tracking-[-0.02em]"
            >
              {product.name}
            </h2>
            <p className="mt-0.5 text-sm text-[#0A0A0A]/65">
              {product.subtitle} — {product.price}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close availability panel"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-[#0A0A0A]/15 transition-colors hover:bg-[#0A0A0A] hover:text-[#F5F2EB]"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <span className="font-mono text-[10px] tracking-[0.18em] text-[#0A0A0A]/55 uppercase">
            Status
          </span>
          <span
            className={`px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase ${
              LEVEL_STYLES[product.availabilityLevel] || LEVEL_STYLES.in_stock
            }`}
          >
            {product.availability}
          </span>
        </div>

        <div className="mt-6">
          <div className="mb-3 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-[#0A0A0A]/55 uppercase">
            <span>Size</span>
            <span>Availability</span>
          </div>
          <ul className="divide-y divide-[#0A0A0A]/10 border-y border-[#0A0A0A]/12">
            {product.availableSizes.map((entry) => {
              const soldOut = entry.remaining === 0;
              return (
                <li
                  key={entry.size}
                  className={`flex items-center justify-between py-3 text-sm ${
                    soldOut ? "text-[#0A0A0A]/35" : "text-[#0A0A0A]"
                  }`}
                >
                  <span
                    className={`font-mono text-xs font-medium tracking-[0.1em] ${
                      soldOut ? "line-through" : ""
                    }`}
                  >
                    {entry.size}
                  </span>
                  <span className="flex items-center gap-2 font-mono text-[11px] tracking-[0.06em]">
                    {!soldOut && (
                      <span
                        className={`inline-block h-1.5 w-1.5 rounded-full ${
                          entry.remaining <= 3 ? "bg-[#7BFF00] ring-1 ring-[#0A0A0A]/40" : "bg-[#0A0A0A]"
                        }`}
                      />
                    )}
                    {soldOut
                      ? "Sold Out"
                      : `${entry.status} (${entry.remaining})`}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="mt-5 text-xs leading-relaxed text-[#0A0A0A]/65">
          {product.fabric}. {product.notes}
        </p>

        <div className="mt-6 flex items-center justify-between gap-3 pt-1">
          <span className="font-mono text-[10px] tracking-[0.16em] text-[#0A0A0A]/50 uppercase">
            Private Showroom Allocation
          </span>
          <button
            type="button"
            onClick={handleClose}
            className="cursor-pointer border border-[#0A0A0A] bg-[#0A0A0A] px-5 py-2.5 font-mono text-[11px] font-medium tracking-[0.16em] text-[#F5F2EB] uppercase transition-colors hover:bg-transparent hover:text-[#0A0A0A]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
