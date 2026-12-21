"use client";

import { useState } from "react";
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

  const isDetailOpen = selectedIndex !== null;

  const goHome = () => {
    setIsMobileMenuOpen(false);
    setAvailabilityProduct(null);
    setSelectedIndex(null);
  };

  return (
    <div className="showroom-canvas relative flex min-h-screen w-full flex-col overflow-x-hidden bg-[#F5F2EB] text-[#0A0A0A]">
      {/* Opening Preloader Curtain */}
      <Preloader />

      {/* Minimal Editorial Header */}
      <header
        className={`relative z-20 flex items-center justify-between border-b border-[#0A0A0A]/8 bg-[#F5F2EB]/92 px-5 py-3.5 shadow-[0_6px_24px_-10px_rgba(10,10,10,0.16)] backdrop-blur-sm transition-opacity duration-300 sm:px-10 sm:py-4 ${
          isDetailOpen ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <BrandLogo
          theme="light"
          showWordmark
          size="sm"
          onClick={() => {
            setAvailabilityProduct(null);
            setSelectedIndex(null);
          }}
        />

        <p className="hidden font-mono text-[10px] tracking-[0.24em] text-[#0A0A0A]/50 uppercase md:block">
          Archive 04 — Digital Showroom
        </p>

        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#0A0A0A]/65 uppercase">
            {String(PRODUCTS.length).padStart(2, "0")} Pieces
          </span>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Open mobile menu"
            className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#0A0A0A]/20 bg-[#F5F2EB] text-[#0A0A0A] transition-colors hover:bg-[#7BFF00] md:hidden"
          >
            <Menu className="h-4 w-4" strokeWidth={1.7} />
          </button>
        </div>
      </header>

      {/* Main Horizontal Rack (Desktop/Tablet) & Swipeable Showcase (Mobile) */}
      <ShowroomRack
        products={PRODUCTS}
        onSelectProduct={(idx) => setSelectedIndex(idx)}
        isDetailOpen={isDetailOpen}
      />

      {/* Immersive Product Detail Presentation */}
      {isDetailOpen && (
        <GarmentDetail
          products={PRODUCTS}
          activeIndex={selectedIndex}
          onChangeIndex={(nextIdx) => setSelectedIndex(nextIdx)}
          onClose={() => {
            setAvailabilityProduct(null);
            setSelectedIndex(null);
          }}
          onOpenAvailability={(product) => setAvailabilityProduct(product)}
          isAvailabilityOpen={Boolean(availabilityProduct)}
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
        onClose={() => setIsMobileMenuOpen(false)}
        onGoHome={goHome}
      />

      {/* Fixed Bottom Neon-Green Announcement Ticker */}
      <Ticker />
    </div>
  );
}
