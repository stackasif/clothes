"use client";

import { useState } from "react";
import { PRODUCTS } from "@/data/products";
import ShowroomRack from "./ShowroomRack";
import GarmentDetail from "./GarmentDetail";
import AvailabilityPanel from "./AvailabilityPanel";
import Ticker from "./Ticker";
import Preloader from "./Preloader";
import BrandLogo from "./BrandLogo";

export default function ShowroomExperience() {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [availabilityProduct, setAvailabilityProduct] = useState(null);

  const isDetailOpen = selectedIndex !== null;

  return (
    <div className="showroom-canvas relative flex min-h-screen w-full flex-col overflow-x-hidden bg-[#F5F2EB] text-[#0A0A0A]">
      {/* Opening Preloader Curtain */}
      <Preloader />

      {/* Minimal Editorial Header */}
      <header
        className={`relative z-20 flex items-center justify-between px-5 pt-5 transition-opacity duration-300 sm:px-10 sm:pt-7 ${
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

        <span className="font-mono text-[10px] tracking-[0.2em] text-[#0A0A0A]/65 uppercase">
          {String(PRODUCTS.length).padStart(2, "0")} Pieces
        </span>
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

      {/* Fixed Bottom Neon-Green Announcement Ticker */}
      <Ticker />
    </div>
  );
}
