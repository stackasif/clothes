"use client";

import { TICKER_ITEMS } from "@/data/products";

export default function Ticker() {
  const repeated = [...TICKER_ITEMS, ...TICKER_ITEMS];

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 h-9 overflow-hidden border-t border-black/15 bg-[#7BFF00] text-[#0A0A0A] select-none"
      role="region"
      aria-label="Brand announcement ticker"
    >
      <div className="ticker-track flex h-full w-max items-center">
        {[0, 1].map((dupIndex) => (
          <div
            key={dupIndex}
            className="flex shrink-0 items-center gap-8 pr-8"
            aria-hidden={dupIndex === 1}
          >
            {repeated.map((item, idx) => (
              <span
                key={`${dupIndex}-${idx}`}
                className="flex shrink-0 items-center gap-8 whitespace-nowrap font-mono text-[11px] font-semibold tracking-[0.18em] uppercase"
              >
                <span>{item}</span>
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#0A0A0A]" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
