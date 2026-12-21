"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Menu } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import ShowroomRack from "./ShowroomRack";
import GarmentDetail from "./GarmentDetail";
import AvailabilityPanel from "./AvailabilityPanel";
import Ticker from "./Ticker";
import Preloader from "./Preloader";
import BrandLogo from "./BrandLogo";
import MobileMenu from "./MobileMenu";

export default function ShowroomExperience() {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [availabilityProduct, setAvailabilityProduct] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const toastTimerRef = useRef(null);
  const toastRef = useRef(null);
  // Tracks whether a detail/menu overlay history entry is currently active
  const overlayHistoryActiveRef = useRef(false);

  const isDetailOpen = selectedIndex !== null;

  const openProduct = useCallback((idx) => {
    setSelectedIndex(idx);
    if (typeof window !== "undefined") {
      if (!overlayHistoryActiveRef.current) {
        window.history.pushState(
          { showroomView: "detail", index: idx },
          "",
          `#${PRODUCTS[idx].id}`
        );
        overlayHistoryActiveRef.current = true;
      } else {
        window.history.replaceState(
          { showroomView: "detail", index: idx },
          "",
          `#${PRODUCTS[idx].id}`
        );
      }
    }
  }, []);

  const changeProduct = useCallback((nextIdx) => {
    setSelectedIndex(nextIdx);
    if (typeof window !== "undefined" && overlayHistoryActiveRef.current) {
      window.history.replaceState(
        { showroomView: "detail", index: nextIdx },
        "",
        `#${PRODUCTS[nextIdx].id}`
      );
    }
  }, []);

  const openMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(true);
    if (typeof window !== "undefined" && !overlayHistoryActiveRef.current) {
      window.history.pushState({ showroomView: "menu" }, "", "#menu");
      overlayHistoryActiveRef.current = true;
    }
  }, []);

  const closeOverlaysState = useCallback(() => {
    setIsMobileMenuOpen(false);
    setAvailabilityProduct(null);
    setSelectedIndex(null);
  }, []);

  const goHome = useCallback(() => {
    closeOverlaysState();
    if (typeof window !== "undefined" && overlayHistoryActiveRef.current) {
      overlayHistoryActiveRef.current = false;
      window.history.back();
    }
  }, [closeOverlaysState]);

  // Handle mobile hardware back button / edge-swipe back / browser Back button
  useEffect(() => {
    const handlePopState = () => {
      overlayHistoryActiveRef.current = false;
      setAvailabilityProduct(null);
      setIsMobileMenuOpen(false);
      setSelectedIndex(null);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const showToast = useCallback((type, productName) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({
      id: Date.now(),
      type,
      label: type === "order" ? "Order Placed" : "Added to Cart",
      productName,
    });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 2800);
  }, []);

  useEffect(() => {
    if (!toast || !toastRef.current) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    gsap.fromTo(
      toastRef.current,
      { opacity: 0, y: -20 },
      { opacity: 1, y: 0, duration: 0.34, ease: "power3.out" }
    );
  }, [toast]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  return (
    <div className="showroom-canvas relative flex min-h-screen w-full flex-col overflow-x-hidden bg-[#F5F2EB] text-[#0A0A0A]">
      {/* Opening Preloader Curtain */}
      <Preloader />

      {/* Global Top Toast Notification (persists across redirect to home) */}
      {toast && (
        <button
          ref={toastRef}
          key={toast.id}
          type="button"
          onClick={() => setToast(null)}
          role="status"
          aria-live="polite"
          className="fixed top-4 left-1/2 z-[120] flex -translate-x-1/2 cursor-pointer items-center gap-2.5 border border-[#0A0A0A] bg-[#0A0A0A] px-4 py-2.5 font-mono text-[10px] tracking-[0.16em] text-[#F5F2EB] uppercase shadow-[0_12px_32px_-8px_rgba(0,0,0,0.45)] sm:top-5 sm:px-5 sm:text-[11px]"
        >
          <span className="inline-block h-2 w-2 rounded-full bg-[#7BFF00]" />
          <span className="font-semibold text-[#7BFF00]">{toast.label}</span>
          <span className="hidden text-[#F5F2EB]/45 sm:inline">—</span>
          <span className="hidden max-w-[200px] truncate text-[#F5F2EB]/85 sm:inline">
            {toast.productName}
          </span>
        </button>
      )}

      {/* Minimal Editorial Header */}
      <header
        className={`relative z-20 flex items-center justify-between border-b border-[#0A0A0A]/8 bg-[#F5F2EB]/92 px-5 py-3.5 shadow-[0_6px_24px_-10px_rgba(10,10,10,0.16)] backdrop-blur-sm transition-opacity duration-300 sm:px-10 sm:py-4 ${
          isDetailOpen ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <BrandLogo theme="light" showWordmark size="sm" onClick={goHome} />

        <p className="hidden font-mono text-[10px] tracking-[0.24em] text-[#0A0A0A]/50 uppercase md:block">
          Archive 04 — Digital Showroom
        </p>

        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#0A0A0A]/65 uppercase">
            {String(PRODUCTS.length).padStart(2, "0")} Pieces
          </span>
          <button
            type="button"
            onClick={openMobileMenu}
            aria-label="Open mobile menu"
            className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#0A0A0A]/20 bg-[#F5F2EB] text-[#0A0A0A] transition-colors hover:bg-[#7BFF00] md:hidden"
          >
            <Menu className="h-4 w-4" strokeWidth={1.7} />
          </button>
        </div>
      </header>

      {/* Main Horizontal Hanging Rack (Mobile + Tablet + Desktop) */}
      <ShowroomRack
        products={PRODUCTS}
        onSelectProduct={openProduct}
        isDetailOpen={isDetailOpen}
      />

      {/* Immersive 3D Product Detail Presentation */}
      {isDetailOpen && (
        <GarmentDetail
          products={PRODUCTS}
          activeIndex={selectedIndex}
          onChangeIndex={changeProduct}
          onClose={goHome}
          onOpenAvailability={(product) => setAvailabilityProduct(product)}
          isAvailabilityOpen={Boolean(availabilityProduct)}
          onShowToast={showToast}
        />
      )}

      {/* Minimal Availability Drawer/Panel */}
      {availabilityProduct && (
        <AvailabilityPanel
          product={availabilityProduct}
          onClose={() => setAvailabilityProduct(null)}
        />
      )}

      {/* Full-Screen Neon-Green Mobile Menu */}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={goHome}
        onGoHome={goHome}
      />

      {/* Fixed Bottom Neon-Green Announcement Ticker */}
      <Ticker />
    </div>
  );
}
