"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowLeft, ArrowRight, Check, Rotate3d, ShoppingBag, X } from "lucide-react";
import BrandLogo from "./BrandLogo";

function normalizeAngle(deg) {
  return ((deg % 360) + 360) % 360;
}

export default function GarmentDetail({
  products,
  activeIndex,
  onChangeIndex,
  onClose,
  onOpenAvailability,
  isAvailabilityOpen,
}) {
  const [view, setView] = useState("front");
  const [isRotating, setIsRotating] = useState(false);
  const [autoSpin, setAutoSpin] = useState(false);
  const [displayAngle, setDisplayAngle] = useState(0);
  const [toast, setToast] = useState(null);

  const containerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const toastRef = useRef(null);
  const stageRef = useRef(null);
  const garmentRef = useRef(null);
  const pivotRef = useRef(null);
  const frontSheenRef = useRef(null);
  const backSheenRef = useRef(null);
  const metaRef = useRef(null);
  const controlsRef = useRef(null);
  const isFirstMount = useRef(true);
  const slideDirRef = useRef(1);

  // Live 3D rotation state (stored in ref for 60fps updates without re-renders)
  const rotRef = useRef({ y: 0, x: 0 });
  const dragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    startRotY: 0,
    startRotX: 0,
    lastX: 0,
    lastTime: 0,
    velY: 0,
  });
  const spinRafRef = useRef(null);
  const activeTweenRef = useRef(null);

  const product = products[activeIndex];
  const total = products.length;

  const prefersReducedMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Apply 3D transform and subtle studio lighting sheen based on angle
  const applyTransform = useCallback((rotY, rotX) => {
    rotRef.current.y = rotY;
    rotRef.current.x = rotX;

    if (pivotRef.current) {
      pivotRef.current.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    }

    const norm = normalizeAngle(rotY);
    const frontFacing = norm <= 90 || norm >= 270;
    const rad = (rotY * Math.PI) / 180;
    const sheenOpacity = Math.abs(Math.sin(rad)) * 0.22;

    if (frontSheenRef.current) {
      frontSheenRef.current.style.opacity = frontFacing
        ? String(sheenOpacity)
        : "0";
    }
    if (backSheenRef.current) {
      backSheenRef.current.style.opacity = !frontFacing
        ? String(sheenOpacity)
        : "0";
    }

    setView((prev) => {
      const next = frontFacing ? "front" : "back";
      return prev === next ? prev : next;
    });
    setDisplayAngle((prev) => {
      const rounded = Math.round(norm);
      return Math.abs(prev - rounded) >= 2 ? rounded : prev;
    });
  }, []);

  const stopAutoSpin = useCallback(() => {
    setAutoSpin(false);
    if (spinRafRef.current) {
      cancelAnimationFrame(spinRafRef.current);
      spinRafRef.current = null;
    }
  }, []);

  // Animate smoothly to a target Y angle
  const tweenToAngle = useCallback(
    (targetY, targetX = 0, duration = 0.72) => {
      stopAutoSpin();
      if (activeTweenRef.current) activeTweenRef.current.kill();

      const proxy = { y: rotRef.current.y, x: rotRef.current.x };
      if (prefersReducedMotion()) {
        applyTransform(targetY, targetX);
        return;
      }

      activeTweenRef.current = gsap.to(proxy, {
        y: targetY,
        x: targetX,
        duration,
        ease: "power3.out",
        onUpdate: () => applyTransform(proxy.y, proxy.x),
      });
    },
    [applyTransform, stopAutoSpin]
  );

  // Initial opening animation
  useEffect(() => {
    const reduced = prefersReducedMotion();
    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.set(
          [
            containerRef.current,
            garmentRef.current,
            metaRef.current,
            controlsRef.current,
          ],
          { opacity: 1, x: 0, y: 0, scale: 1 }
        );
        return;
      }

      const tl = gsap.timeline();
      tl.fromTo(
        containerRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.34, ease: "power2.out" }
      )
        .fromTo(
          garmentRef.current,
          { opacity: 0, y: 28, scale: 0.92 },
          { opacity: 1, y: 0, scale: 1, duration: 0.68, ease: "power3.out" },
          "-=0.16"
        )
        .fromTo(
          metaRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" },
          "-=0.38"
        )
        .fromTo(
          controlsRef.current,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" },
          "-=0.32"
        );
    }, containerRef);

    return () => {
      if (spinRafRef.current) cancelAnimationFrame(spinRafRef.current);
      if (activeTweenRef.current) activeTweenRef.current.kill();
      ctx.revert();
    };
  }, []);

  // Animate garment transitions on product change
  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }

    if (activeTweenRef.current) activeTweenRef.current.kill();
    if (spinRafRef.current) {
      cancelAnimationFrame(spinRafRef.current);
      spinRafRef.current = null;
    }
    rotRef.current = { y: 0, x: 0 };
    if (pivotRef.current) {
      pivotRef.current.style.transform = "rotateX(0deg) rotateY(0deg)";
    }

    const reduced = prefersReducedMotion();
    const dir = slideDirRef.current;

    if (reduced) return;

    const tl = gsap.timeline();
    tl.fromTo(
      garmentRef.current,
      { opacity: 0, x: dir * 48, scale: 0.96 },
      { opacity: 1, x: 0, scale: 1, duration: 0.52, ease: "power3.out" }
    ).fromTo(
      metaRef.current,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.36, ease: "power2.out" },
      "-=0.34"
    );
  }, [activeIndex]);

  // Continuous smooth 360° auto-spin loop
  useEffect(() => {
    if (!autoSpin || isAvailabilityOpen) return;
    if (prefersReducedMotion()) return;

    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      applyTransform(rotRef.current.y + dt * 52, 0);
      spinRafRef.current = requestAnimationFrame(tick);
    };
    spinRafRef.current = requestAnimationFrame(tick);

    return () => {
      if (spinRafRef.current) {
        cancelAnimationFrame(spinRafRef.current);
        spinRafRef.current = null;
      }
    };
  }, [autoSpin, isAvailabilityOpen, applyTransform]);

  // Front / Back toggle spins the garment in real 3D space (shortest angular path)
  const handleToggleView = (nextView) => {
    const currentNorm = normalizeAngle(rotRef.current.y);
    const targetNorm = nextView === "front" ? 0 : 180;
    let delta = targetNorm - currentNorm;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    if (Math.abs(delta) < 1 && !autoSpin) return;
    tweenToAngle(rotRef.current.y + delta, 0, 0.72);
  };

  // Drag / Touch to rotate garment freely in 3D
  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    stopAutoSpin();
    if (activeTweenRef.current) activeTweenRef.current.kill();

    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      startRotY: rotRef.current.y,
      startRotX: rotRef.current.x,
      lastX: e.clientX,
      lastTime: performance.now(),
      velY: 0,
    };
    setIsRotating(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    const state = dragRef.current;
    if (!state.active) return;

    const now = performance.now();
    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;
    const dt = Math.max(8, now - state.lastTime);

    state.velY = ((e.clientX - state.lastX) / dt) * 160;
    state.lastX = e.clientX;
    state.lastTime = now;

    const nextY = state.startRotY + dx * 0.65;
    const nextX = Math.max(-16, Math.min(16, state.startRotX - dy * 0.14));
    applyTransform(nextY, nextX);
  };

  const handlePointerUp = () => {
    const state = dragRef.current;
    if (!state.active) return;
    state.active = false;
    setIsRotating(false);

    // Smooth inertia glide + settle vertical tilt gently back to 0°
    const momentumY = Math.max(-140, Math.min(140, state.velY * 0.45));
    const targetY = rotRef.current.y + momentumY;
    const proxy = { y: rotRef.current.y, x: rotRef.current.x };

    if (prefersReducedMotion()) {
      applyTransform(rotRef.current.y, 0);
      return;
    }

    activeTweenRef.current = gsap.to(proxy, {
      y: targetY,
      x: 0,
      duration: 0.7,
      ease: "power3.out",
      onUpdate: () => applyTransform(proxy.y, proxy.x),
    });
  };

  const goPrev = () => {
    stopAutoSpin();
    slideDirRef.current = -1;
    setView("front");
    setDisplayAngle(0);
    onChangeIndex((activeIndex - 1 + total) % total);
  };

  const goNext = () => {
    stopAutoSpin();
    slideDirRef.current = 1;
    setView("front");
    setDisplayAngle(0);
    onChangeIndex((activeIndex + 1) % total);
  };

  const handleClose = () => {
    stopAutoSpin();
    const reduced = prefersReducedMotion();
    if (reduced) {
      onClose();
      return;
    }

    const tl = gsap.timeline({ onComplete: onClose });
    tl.to([metaRef.current, controlsRef.current], {
      opacity: 0,
      y: 8,
      duration: 0.2,
      ease: "power2.in",
    })
      .to(
        garmentRef.current,
        { opacity: 0, scale: 0.92, y: 18, duration: 0.28, ease: "power2.in" },
        "<"
      )
      .to(
        containerRef.current,
        { opacity: 0, duration: 0.22, ease: "power2.in" },
        "-=0.14"
      );
  };

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e) => {
      if (isAvailabilityOpen) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, isAvailabilityOpen]);

  // Preload adjacent garment images for zero-flicker switching
  useEffect(() => {
    const prevIdx = (activeIndex - 1 + total) % total;
    const nextIdx = (activeIndex + 1) % total;
    [products[prevIdx], products[nextIdx], product].forEach((p) => {
      if (!p) return;
      [p.frontImage, p.backImage].forEach((src) => {
        const img = new window.Image();
        img.src = src;
      });
    });
  }, [activeIndex, products, product, total]);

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
    }, 2600);
  }, []);

  useEffect(() => {
    if (!toast || !toastRef.current || prefersReducedMotion()) return;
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

  if (!product) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-40 flex flex-col bg-[#F5F2EB] text-[#0A0A0A]"
      role="dialog"
      aria-modal="true"
      aria-label={`${product.name} 3D detail view`}
    >
      {/* Top Toast Notification (Added to Cart / Order Placed) */}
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
      {/* Detail Top Bar */}
      <header className="relative z-10 flex items-center justify-between border-b border-[#0A0A0A]/8 bg-[#F5F2EB]/92 px-5 py-3.5 shadow-[0_6px_24px_-10px_rgba(10,10,10,0.16)] backdrop-blur-sm sm:px-10 sm:py-4">
        <div className="flex items-center gap-4">
          <BrandLogo
            theme="light"
            showWordmark
            size="sm"
            onClick={handleClose}
            ariaLabel="Return to Sarfraz home showroom"
          />
          <span
            className="hidden h-4 w-px bg-[#0A0A0A]/18 sm:inline-block"
            aria-hidden="true"
          />
          <div className="hidden items-center gap-2 font-mono text-[11px] tracking-[0.2em] uppercase sm:flex">
            <span className="font-semibold text-[#0A0A0A]">
              {product.index} / {String(total).padStart(2, "0")}
            </span>
          </div>
        </div>

        <span className="hidden items-center gap-2 font-mono text-[10px] tracking-[0.22em] text-[#0A0A0A]/50 uppercase md:inline-flex">
          <Rotate3d className="h-3.5 w-3.5" strokeWidth={1.5} />
          Drag Garment to Rotate 360°
        </span>

        <button
          type="button"
          onClick={handleClose}
          aria-label="Close product detail view"
          className="group flex cursor-pointer items-center gap-2 border border-[#0A0A0A]/15 bg-[#F5F2EB]/90 px-3.5 py-2 font-mono text-[11px] tracking-[0.18em] uppercase transition-colors hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#F5F2EB]"
        >
          <span className="hidden sm:inline">Close</span>
          <X
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-90"
            strokeWidth={1.6}
          />
        </button>
      </header>

      {/* Main Centered 3D Garment Stage */}
      <main
        ref={stageRef}
        className="relative flex min-h-0 flex-1 flex-col items-center justify-center px-4 pb-16 sm:px-10 sm:pb-16"
        style={{ perspective: "1350px" }}
      >
        {/* Desktop Prev / Next Arrows */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous garment"
          className="absolute left-4 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center border border-[#0A0A0A]/15 bg-[#F5F2EB]/85 text-[#0A0A0A] transition-all duration-300 hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#F5F2EB] sm:left-8 md:flex lg:left-12"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
        </button>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next garment"
          className="absolute right-4 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center border border-[#0A0A0A]/15 bg-[#F5F2EB]/85 text-[#0A0A0A] transition-all duration-300 hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#F5F2EB] sm:right-8 md:flex lg:right-12"
        >
          <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
        </button>

        {/* Centered Interactive 3D Garment Container */}
        <div
          ref={garmentRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`relative flex w-full max-w-[300px] touch-none select-none items-center justify-center sm:max-w-[380px] lg:max-w-[430px] ${
            isRotating ? "cursor-grabbing" : "cursor-grab"
          }`}
          style={{
            aspectRatio: "4 / 5",
            maxHeight: "calc(100vh - 315px)",
          }}
        >
          {/* Subtle architectural hanger rail aligned precisely to hook arch */}
          <span
            className="pointer-events-none absolute -left-[45vw] -right-[45vw] z-0 h-px bg-[#0A0A0A]/14"
            style={{ top: "3.2%" }}
            aria-hidden="true"
          />

          {/* 3D Double-Sided Garment Pivot */}
          <div
            ref={pivotRef}
            className="relative z-10 h-full w-full will-change-transform"
            style={{
              transformStyle: "preserve-3d",
              transform: "rotateX(0deg) rotateY(0deg)",
            }}
          >
            {/* FRONT FACE */}
            <div
              className="absolute inset-0 h-full w-full"
              style={{
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
              }}
            >
              <img
                src={product.frontImage}
                alt={`${product.name} — Front view`}
                draggable={false}
                className="h-full w-full select-none object-contain object-top"
              />
              <div
                ref={frontSheenRef}
                className="pointer-events-none absolute inset-0"
                style={{
                  opacity: 0,
                  background:
                    "linear-gradient(105deg, rgba(255,255,255,0) 25%, rgba(255,255,255,0.45) 50%, rgba(10,10,10,0.22) 85%)",
                }}
              />
            </div>

            {/* BACK FACE (180° opposite side in 3D space) */}
            <div
              className="absolute inset-0 h-full w-full"
              style={{
                transform: "rotateY(180deg)",
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
              }}
            >
              <img
                src={product.backImage}
                alt={`${product.name} — Back view`}
                draggable={false}
                className="h-full w-full select-none object-contain object-top"
              />
              <div
                ref={backSheenRef}
                className="pointer-events-none absolute inset-0"
                style={{
                  opacity: 0,
                  background:
                    "linear-gradient(105deg, rgba(10,10,10,0.22) 15%, rgba(255,255,255,0.45) 50%, rgba(255,255,255,0) 75%)",
                }}
              />
            </div>
          </div>

          {/* Subtle live 3D angle indicator pill */}
          <span
            className="pointer-events-none absolute right-2 bottom-2 z-20 inline-flex items-center gap-1.5 border border-[#0A0A0A]/12 bg-[#F5F2EB]/85 px-2 py-1 font-mono text-[9px] tracking-[0.16em] text-[#0A0A0A]/70 uppercase tabular-nums backdrop-blur-[2px]"
            aria-hidden="true"
          >
            <Rotate3d className="h-3 w-3" strokeWidth={1.6} />
            {String(displayAngle).padStart(3, "0")}°
          </span>
        </div>

        {/* Product Name & Minimal Meta */}
        <div ref={metaRef} className="mt-2 text-center sm:mt-3">
          <h1 className="text-lg font-medium tracking-[-0.025em] text-[#0A0A0A] sm:text-2xl">
            {product.name}
          </h1>
          <p className="mt-1 font-mono text-[10px] tracking-[0.2em] text-[#0A0A0A]/55 uppercase sm:text-[11px]">
            {product.subtitle} · {product.price}
          </p>
        </div>

        {/* Interactive Controls Row */}
        <div
          ref={controlsRef}
          className="mt-4 flex flex-wrap items-center justify-center gap-2.5 sm:mt-5 sm:gap-3.5"
        >
          {/* Mobile Prev Button */}
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous garment"
            className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#0A0A0A]/20 text-[#0A0A0A] transition-colors hover:bg-[#0A0A0A] hover:text-[#F5F2EB] md:hidden"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
          </button>

          {/* Front / Back Switch (synced with 3D spin) */}
          <div
            className="inline-flex border border-[#0A0A0A]/20 bg-[#F5F2EB]"
            role="group"
            aria-label="Garment angle toggle"
          >
            <button
              type="button"
              onClick={() => handleToggleView("front")}
              aria-pressed={view === "front"}
              className={`cursor-pointer px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.18em] uppercase transition-colors sm:px-5 sm:text-[11px] ${
                view === "front"
                  ? "bg-[#0A0A0A] text-[#F5F2EB]"
                  : "text-[#0A0A0A]/65 hover:text-[#0A0A0A]"
              }`}
            >
              Front
            </button>
            <button
              type="button"
              onClick={() => handleToggleView("back")}
              aria-pressed={view === "back"}
              className={`cursor-pointer border-l border-[#0A0A0A]/20 px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.18em] uppercase transition-colors sm:px-5 sm:text-[11px] ${
                view === "back"
                  ? "bg-[#0A0A0A] text-[#F5F2EB]"
                  : "text-[#0A0A0A]/65 hover:text-[#0A0A0A]"
              }`}
            >
              Back
            </button>
          </div>

          {/* 360° Auto-Spin Toggle */}
          <button
            type="button"
            onClick={() => setAutoSpin((prev) => !prev)}
            aria-pressed={autoSpin}
            aria-label="Toggle 360 degree 3D auto-rotation"
            className={`inline-flex cursor-pointer items-center gap-1.5 border px-3.5 py-2 font-mono text-[10px] font-semibold tracking-[0.16em] uppercase transition-colors sm:text-[11px] ${
              autoSpin
                ? "border-[#0A0A0A] bg-[#7BFF00] text-[#0A0A0A]"
                : "border-[#0A0A0A]/20 text-[#0A0A0A]/80 hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
            }`}
          >
            <Rotate3d className="h-3.5 w-3.5" strokeWidth={1.6} />
            360°
          </button>

          {/* Mobile Next Button */}
          <button
            type="button"
            onClick={goNext}
            aria-label="Next garment"
            className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#0A0A0A]/20 text-[#0A0A0A] transition-colors hover:bg-[#0A0A0A] hover:text-[#F5F2EB] md:hidden"
          >
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
          </button>

          {/* See Availability Button */}
          <button
            type="button"
            onClick={() => onOpenAvailability(product)}
            className="cursor-pointer border-b border-[#0A0A0A] px-1 py-2 font-mono text-[10px] font-semibold tracking-[0.18em] text-[#0A0A0A] uppercase transition-opacity hover:opacity-60 sm:text-[11px]"
          >
            See Availability
          </button>
        </div>

        {/* Dummy Add to Cart & Order Now Action Row */}
        <div className="mt-3.5 flex w-full max-w-[340px] items-center gap-2.5 sm:mt-4 sm:max-w-[380px]">
          <button
            type="button"
            onClick={() => showToast("cart", product.name)}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 border border-[#0A0A0A] bg-transparent px-4 py-2.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#0A0A0A] uppercase transition-colors hover:bg-[#0A0A0A]/8 sm:text-[11px]"
          >
            <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.6} />
            Add to Cart
          </button>

          <button
            type="button"
            onClick={() => showToast("order", product.name)}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 border border-[#0A0A0A] bg-[#0A0A0A] px-4 py-2.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#F5F2EB] uppercase transition-colors hover:bg-[#7BFF00] hover:text-[#0A0A0A] sm:text-[11px]"
          >
            <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
            Order Now
          </button>
        </div>
      </main>
    </div>
  );
}
