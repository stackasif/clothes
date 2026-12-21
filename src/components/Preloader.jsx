"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import BrandLogo from "./BrandLogo";

export default function Preloader({ onComplete }) {
  const [percent, setPercent] = useState(0);
  const [done, setDone] = useState(false);

  const rootRef = useRef(null);
  const bgRef = useRef(null);
  const markRef = useRef(null);
  const lineRef = useRef(null);
  const subRef = useRef(null);
  const barRef = useRef(null);
  const counterRef = useRef(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const progress = { value: 0 };

    const ctx = gsap.context(() => {
      if (prefersReduced) {
        gsap.delayedCall(0.35, () => {
          setDone(true);
          onComplete?.();
        });
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          setDone(true);
          onComplete?.();
        },
      });

      gsap.fromTo(
        bgRef.current,
        { scale: 1.09, opacity: 0.7 },
        { scale: 1, opacity: 1, duration: 2.3, ease: "power2.out" }
      );

      tl.fromTo(
        markRef.current,
        { opacity: 0, scale: 0.85, y: 12 },
        { opacity: 1, scale: 1, y: 0, duration: 0.55, ease: "power3.out" }
      )
        .fromTo(
          lineRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.65, ease: "power3.out" },
          "-=0.25"
        )
        .fromTo(
          [subRef.current, counterRef.current],
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" },
          "-=0.35"
        )
        .to(
          progress,
          {
            value: 100,
            duration: 1.5,
            ease: "power2.inOut",
            onUpdate: () => {
              const v = Math.round(progress.value);
              setPercent(v);
              if (barRef.current) {
                barRef.current.style.transform = `scaleX(${progress.value / 100})`;
              }
            },
          },
          "-=0.45"
        )
        .to(
          [markRef.current, lineRef.current, subRef.current, counterRef.current],
          {
            opacity: 0,
            y: -14,
            duration: 0.32,
            ease: "power2.in",
          },
          "+=0.14"
        )
        .to(
          rootRef.current,
          {
            yPercent: -100,
            duration: 0.72,
            ease: "power4.inOut",
          },
          "-=0.08"
        );
    }, rootRef);

    return () => ctx.revert();
  }, [onComplete]);

  if (done) return null;

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#0A0A0A] px-6 text-[#F5F2EB] select-none"
      role="status"
      aria-live="polite"
      aria-label="Loading Sarfraz Clothing Store"
    >
      {/* Full-bleed background photo with subtle slow zoom */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={bgRef}
        src="/images/preloader-bg.jpg"
        alt=""
        aria-hidden="true"
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-center"
      />

      {/* Dark cinematic scrim & vignette for crisp text readability */}
      <div
        className="pointer-events-none absolute inset-0 bg-[#0A0A0A]/55"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at center, rgba(10,10,10,0.28) 0%, rgba(10,10,10,0.78) 100%)",
        }}
        aria-hidden="true"
      />

      {/* Foreground Content */}
      <div className="relative z-10 flex flex-col items-center">
        {/* Uploaded Sarfraz S Logo Mark */}
        <div ref={markRef}>
          <BrandLogo theme="dark" showWordmark={false} size="sm" />
        </div>

        {/* Welcome Headline */}
        <h1
          ref={lineRef}
          className="mt-3 max-w-2xl text-center font-sans text-2xl font-normal leading-snug tracking-[-0.02em] text-[#F5F2EB]/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.55)] sm:text-4xl"
        >
          Welcome to{" "}
          <span className="mx-1 inline-block -skew-x-6 bg-[#7BFF00] px-2.5 py-0.5 font-semibold italic tracking-[-0.03em] text-[#0A0A0A] shadow-[0_8px_28px_-6px_rgba(123,255,0,0.45)] sm:px-3.5">
            Sarfraz Clothing
          </span>{" "}
          Store
        </h1>

        <p
          ref={subRef}
          className="mt-1.5 font-mono text-[10px] tracking-[0.26em] text-[#F5F2EB]/75 uppercase sm:text-[11px]"
        >
          Archive 04 — Digital Showroom
        </p>

        {/* Hairline Neon-Green Loading Bar & Counter */}
        <div className="mt-6 w-full max-w-[260px]">
          <div className="relative h-[1.5px] w-full overflow-hidden bg-[#F5F2EB]/25">
            <div
              ref={barRef}
              className="h-full w-full origin-left bg-[#7BFF00]"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
          <div
            ref={counterRef}
            className="mt-3 flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-[#F5F2EB]/80 uppercase"
          >
            <span>Loading Rack</span>
            <span className="tabular-nums text-[#7BFF00]">
              {String(percent).padStart(3, "0")}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
