"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowLeft, ArrowUpRight, X } from "lucide-react";
import BrandLogo from "./BrandLogo";

const MENU_ITEMS = [
  { id: "new-drops", index: "01", label: "New Drops", tag: "Season 04" },
  { id: "lookbook", index: "02", label: "Lookbook", tag: "Editorial" },
  { id: "collections", index: "03", label: "Collections", tag: "Archive" },
  { id: "about", index: "04", label: "About Sarfraz", tag: "Story" },
  { id: "stockists", index: "05", label: "Stockists", tag: "Global" },
  { id: "contact", index: "06", label: "Contact", tag: "Studio" },
];

export default function MobileMenu({ isOpen, onClose, onGoHome }) {
  const [selectedItem, setSelectedItem] = useState(null);

  const overlayRef = useRef(null);
  const itemRefs = useRef([]);
  const detailRef = useRef(null);

  const prefersReducedMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const handleClose = useCallback(() => {
    const reduced = prefersReducedMotion();
    if (reduced) {
      setSelectedItem(null);
      onClose();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setSelectedItem(null);
        onClose();
      },
    });
    tl.to(overlayRef.current, {
      yPercent: -100,
      duration: 0.45,
      ease: "power4.inOut",
    });
  }, [onClose]);

  const handleHome = useCallback(() => {
    const reduced = prefersReducedMotion();
    if (reduced) {
      setSelectedItem(null);
      onGoHome();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setSelectedItem(null);
        onGoHome();
      },
    });
    tl.to(overlayRef.current, {
      yPercent: -100,
      duration: 0.45,
      ease: "power4.inOut",
    });
  }, [onGoHome]);

  // Entrance animation when menu opens
  useEffect(() => {
    if (!isOpen || !overlayRef.current) return;

    const reduced = prefersReducedMotion();
    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.set(overlayRef.current, { yPercent: 0, opacity: 1 });
        gsap.set(itemRefs.current, { opacity: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        overlayRef.current,
        { yPercent: -100 },
        { yPercent: 0, duration: 0.5, ease: "power4.out" }
      );
      gsap.fromTo(
        itemRefs.current.filter(Boolean),
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.42,
          stagger: 0.045,
          delay: 0.2,
          ease: "power3.out",
        }
      );
    }, overlayRef);

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      ctx.revert();
    };
  }, [isOpen, handleClose]);

  // Animate "Coming Soon" detail view on item click
  useEffect(() => {
    if (!selectedItem || !detailRef.current || prefersReducedMotion()) return;
    gsap.fromTo(
      detailRef.current,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.38, ease: "power3.out" }
    );
  }, [selectedItem]);

  if (!isOpen) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[90] flex flex-col bg-[#7BFF00] text-[#0A0A0A] md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation menu"
    >
      {/* Top Bar inside full-screen green menu */}
      <div className="flex items-center justify-between border-b border-[#0A0A0A]/15 px-5 py-5">
        <BrandLogo
          theme="light"
          showWordmark
          size="sm"
          onClick={handleHome}
          ariaLabel="Go to Sarfraz home page"
        />

        <button
          type="button"
          onClick={handleClose}
          aria-label="Close mobile menu"
          className="flex h-10 w-10 cursor-pointer items-center justify-center border border-[#0A0A0A]/25 bg-transparent text-[#0A0A0A] transition-colors hover:bg-[#0A0A0A] hover:text-[#7BFF00]"
        >
          <X className="h-4 w-4" strokeWidth={1.8} />
        </button>
      </div>

      {/* Main Content: Menu List OR Coming Soon View */}
      {!selectedItem ? (
        <nav
          className="flex flex-1 flex-col justify-center px-5 py-6"
          aria-label="Store sections"
        >
          <ul className="divide-y divide-[#0A0A0A]/15 border-y border-[#0A0A0A]/15">
            {MENU_ITEMS.map((item, idx) => (
              <li key={item.id}>
                <button
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  className="group flex w-full cursor-pointer items-center justify-between py-4 text-left transition-opacity hover:opacity-70"
                >
                  <span className="flex items-baseline gap-4">
                    <span className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#0A0A0A]/55">
                      {item.index}
                    </span>
                    <span className="font-sans text-2xl font-medium tracking-[-0.025em] text-[#0A0A0A]">
                      {item.label}
                    </span>
                  </span>
                  <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-[#0A0A0A]/60 uppercase">
                    <span>{item.tag}</span>
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.6} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      ) : (
        <div
          ref={detailRef}
          className="flex flex-1 flex-col items-start justify-center px-6 py-8"
        >
          <span className="inline-block border border-[#0A0A0A] bg-[#0A0A0A] px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#7BFF00] uppercase">
            Coming Soon
          </span>

          <p className="mt-5 font-mono text-[11px] tracking-[0.2em] text-[#0A0A0A]/60 uppercase">
            {selectedItem.index} · {selectedItem.tag}
          </p>

          <h2 className="mt-2 font-sans text-4xl font-semibold tracking-[-0.03em] text-[#0A0A0A]">
            {selectedItem.label}
          </h2>

          <p className="mt-4 max-w-sm text-base leading-relaxed font-medium text-[#0A0A0A]/80">
            This tab is currently in development — coming soon. For more
            information, please go to the home page.
          </p>

          <div className="mt-8 flex w-full flex-col gap-3">
            <button
              type="button"
              onClick={handleHome}
              className="w-full cursor-pointer border border-[#0A0A0A] bg-[#0A0A0A] px-5 py-3.5 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#7BFF00] uppercase transition-colors hover:bg-transparent hover:text-[#0A0A0A]"
            >
              Go to Home Page
            </button>

            <button
              type="button"
              onClick={() => setSelectedItem(null)}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 border border-[#0A0A0A]/30 px-5 py-3.5 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#0A0A0A] uppercase transition-colors hover:border-[#0A0A0A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
              Back to Menu
            </button>
          </div>
        </div>
      )}

      {/* Minimal Bottom Footer */}
      <div className="flex items-center justify-between border-t border-[#0A0A0A]/15 px-5 py-4 font-mono text-[10px] tracking-[0.18em] text-[#0A0A0A]/65 uppercase">
        <span>Sarfraz Clothing Store</span>
        <span>Archive 04</span>
      </div>
    </div>
  );
}
