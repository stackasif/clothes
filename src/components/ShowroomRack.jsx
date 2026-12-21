"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

export default function ShowroomRack({ products, onSelectProduct, isDetailOpen }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [mobileIdx, setMobileIdx] = useState(0);
  const [mobileView, setMobileView] = useState("front");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  const sectionRef = useRef(null);
  const scrollerRef = useRef(null);
  const railRef = useRef(null);
  const itemRefs = useRef([]);
  const mobileImgRef = useRef(null);
  const touchStartX = useRef(null);

  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
  });
  const scrollTweenRef = useRef(null);

  const total = products.length;

  const prefersReducedMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const updateScrollMeta = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 1) {
      setScrollProgress(0);
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }
    const p = Math.max(0, Math.min(1, el.scrollLeft / maxScroll));
    setScrollProgress(p);
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < maxScroll - 4);
  }, []);

  // Initial staggered entrance animation
  useEffect(() => {
    const reduced = prefersReducedMotion();
    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.set(railRef.current, { scaleX: 1, opacity: 1 });
        gsap.set(itemRefs.current, { opacity: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        railRef.current,
        { scaleX: 0, opacity: 0 },
        {
          scaleX: 1,
          opacity: 1,
          duration: 0.9,
          ease: "power3.out",
          transformOrigin: "left center",
        }
      );

      gsap.fromTo(
        itemRefs.current.filter(Boolean).slice(0, 8),
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.72,
          stagger: 0.06,
          delay: 0.1,
          ease: "power3.out",
        }
      );
    }, sectionRef);

    updateScrollMeta();
    window.addEventListener("resize", updateScrollMeta);

    return () => {
      window.removeEventListener("resize", updateScrollMeta);
      ctx.revert();
    };
  }, [updateScrollMeta]);

  // Smooth fade when detail view opens
  useEffect(() => {
    if (!sectionRef.current) return;
    const reduced = prefersReducedMotion();

    if (reduced) {
      gsap.set(sectionRef.current, { opacity: isDetailOpen ? 0 : 1 });
      return;
    }

    gsap.to(sectionRef.current, {
      opacity: isDetailOpen ? 0 : 1,
      scale: isDetailOpen ? 0.985 : 1,
      duration: isDetailOpen ? 0.28 : 0.42,
      ease: isDetailOpen ? "power2.in" : "power3.out",
      pointerEvents: isDetailOpen ? "none" : "auto",
    });
  }, [isDetailOpen]);

  // Scroll wheel anywhere on the rack smoothly slides & swaps garments horizontally
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const handleWheel = (e) => {
      if (isDetailOpen) return;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 1) return;

      const delta =
        Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (delta === 0) return;

      e.preventDefault();

      // Multiply wheel delta slightly so scrolling feels responsive & tactile
      const nextTarget = Math.max(
        0,
        Math.min(maxScroll, el.scrollLeft + delta * 1.45)
      );

      if (scrollTweenRef.current) {
        scrollTweenRef.current.kill();
      }

      if (prefersReducedMotion()) {
        el.scrollLeft = nextTarget;
        updateScrollMeta();
        return;
      }

      scrollTweenRef.current = gsap.to(el, {
        scrollLeft: nextTarget,
        duration: 0.45,
        ease: "power3.out",
        onUpdate: updateScrollMeta,
      });
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", handleWheel);
      if (scrollTweenRef.current) scrollTweenRef.current.kill();
    };
  }, [isDetailOpen, updateScrollMeta]);

  const scrollByStep = (direction) => {
    const el = scrollerRef.current;
    if (!el) return;
    const firstItem = itemRefs.current[0];
    const stepSize = firstItem ? firstItem.offsetWidth * 1.85 : el.clientWidth * 0.5;
    const maxScroll = el.scrollWidth - el.clientWidth;
    const target = Math.max(
      0,
      Math.min(maxScroll, el.scrollLeft + direction * stepSize)
    );

    if (scrollTweenRef.current) scrollTweenRef.current.kill();

    if (prefersReducedMotion()) {
      el.scrollLeft = target;
      updateScrollMeta();
      return;
    }

    scrollTweenRef.current = gsap.to(el, {
      scrollLeft: target,
      duration: 0.65,
      ease: "power3.out",
      onUpdate: updateScrollMeta,
    });
  };

  // Drag-to-swap pointer handlers
  const handlePointerDown = (e) => {
    if (e.button !== 0) return;
    const el = scrollerRef.current;
    if (!el) return;
    if (scrollTweenRef.current) scrollTweenRef.current.kill();

    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    const state = dragStateRef.current;
    if (!state.active) return;
    const el = scrollerRef.current;
    if (!el) return;

    const dx = e.clientX - state.startX;
    if (Math.abs(dx) > 6) {
      state.moved = true;
    }
    el.scrollLeft = state.startScrollLeft - dx * 1.15;
    updateScrollMeta();
  };

  const endDrag = () => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setIsDragging(false);
    // Keep `moved` for the immediate click event check, reset on next tick
    setTimeout(() => {
      dragStateRef.current.moved = false;
    }, 0);
  };

  const handleSelectItem = (idx) => {
    if (dragStateRef.current.moved) return;
    onSelectProduct(idx);
  };

  // Mobile swipe transition
  const switchMobile = (nextIdx) => {
    setMobileIdx(nextIdx);
    setMobileView("front");

    if (!prefersReducedMotion() && mobileImgRef.current) {
      gsap.fromTo(
        mobileImgRef.current,
        { opacity: 0, y: 10, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: "power3.out" }
      );
    }
  };

  const handleMobileTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleMobileTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 42) {
      if (delta > 0) switchMobile((mobileIdx - 1 + total) % total);
      else switchMobile((mobileIdx + 1) % total);
    }
  };

  const activeMobile = products[mobileIdx];

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-0 flex-1 flex-col justify-center pb-14 pt-4 md:pb-16"
      aria-label="Digital clothing showroom"
    >
      {/* ─── DESKTOP & TABLET CONTINUOUS SCROLL-TO-SWAP RACK ─── */}
      <div className="relative hidden w-full flex-col justify-center md:flex">
        {/* Left / Right edge step arrows */}
        <button
          type="button"
          onClick={() => scrollByStep(-1)}
          aria-label="Scroll rack left"
          disabled={!canScrollLeft}
          className={`absolute left-4 top-[44%] z-30 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center border border-[#0A0A0A]/18 bg-[#F5F2EB]/90 text-[#0A0A0A] backdrop-blur-[2px] transition-all duration-300 lg:left-6 ${
            canScrollLeft
              ? "opacity-100 hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#F5F2EB]"
              : "pointer-events-none opacity-25"
          }`}
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={1.6} />
        </button>

        <button
          type="button"
          onClick={() => scrollByStep(1)}
          aria-label="Scroll rack right"
          disabled={!canScrollRight}
          className={`absolute right-4 top-[44%] z-30 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center border border-[#0A0A0A]/18 bg-[#F5F2EB]/90 text-[#0A0A0A] backdrop-blur-[2px] transition-all duration-300 lg:right-6 ${
            canScrollRight
              ? "opacity-100 hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#F5F2EB]"
              : "pointer-events-none opacity-25"
          }`}
        >
          <ChevronRight className="h-4 w-4" strokeWidth={1.6} />
        </button>

        {/* Scrollable Rail Container */}
        <div
          ref={scrollerRef}
          onScroll={updateScrollMeta}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
          onPointerCancel={endDrag}
          className={`no-scrollbar relative w-full overflow-x-auto px-14 select-none lg:px-20 ${
            isDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
        >
          <div className="relative flex w-max min-w-full items-start py-2">
            {/* Continuous Architectural Hanging Rail spanning every single garment */}
            <div
              ref={railRef}
              className="pointer-events-none absolute -left-8 -right-8 z-0 h-[1.5px] bg-[#0A0A0A]/24"
              style={{ top: "1.95%" }}
              aria-hidden="true"
            />

            {/* Garments arranged horizontally along the rail */}
            {products.map((product, idx) => {
              const isDimmed = hoveredIdx !== null && hoveredIdx !== idx;
              const isActive = hoveredIdx === idx;

              return (
                <button
                  key={product.id}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => handleSelectItem(idx)}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onFocus={() => setHoveredIdx(idx)}
                  onBlur={() => setHoveredIdx(null)}
                  aria-label={`View ${product.name} (${product.subtitle})`}
                  className="group relative flex w-[235px] shrink-0 cursor-pointer flex-col items-center bg-transparent px-1 text-left outline-none focus-visible:ring-1 focus-visible:ring-[#0A0A0A] lg:w-[258px] xl:w-[278px]"
                  style={{
                    opacity: isDimmed ? 0.42 : 1,
                    transition: "opacity 320ms ease",
                  }}
                >
                  {/* Garment container — hook arch locked directly on the horizontal rail */}
                  <div
                    className="relative flex w-full items-start justify-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5"
                    style={{ aspectRatio: "4 / 5" }}
                  >
                    <img
                      src={product.frontImage}
                      alt={`${product.name} — ${product.subtitle}`}
                      draggable={false}
                      className="relative z-10 h-full w-full select-none object-contain object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                    />
                  </div>

                  {/* Subtle caption revealed on hover/focus */}
                  <div
                    className={`mt-4 flex flex-col items-center text-center transition-all duration-300 ${
                      isActive
                        ? "translate-y-0 opacity-100"
                        : "translate-y-1.5 opacity-60 lg:opacity-0"
                    }`}
                  >
                    <span className="font-mono text-[10px] tracking-[0.2em] text-[#0A0A0A]/50 uppercase">
                      {product.index} · {product.subtitle}
                    </span>
                    <span className="mt-1 whitespace-nowrap text-xs font-medium tracking-[-0.01em] text-[#0A0A0A]">
                      {product.name}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Minimal Rail Progress Track & Instruction */}
        <div className="mx-auto mt-8 flex w-full max-w-[360px] flex-col items-center gap-3 px-4">
          <div className="relative h-[1.5px] w-full overflow-hidden bg-[#0A0A0A]/14">
            <div
              className="absolute top-0 bottom-0 left-0 bg-[#0A0A0A] transition-[width] duration-150"
              style={{
                width: `${Math.max(18, scrollProgress * 100)}%`,
              }}
            />
          </div>
          <p className="font-mono text-[10px] tracking-[0.22em] text-[#0A0A0A]/48 uppercase">
            Scroll or drag rail · {total} Pieces
          </p>
        </div>
      </div>

      {/* ─── MOBILE PORTRAIT SWIPEABLE SHOWCASE ─── */}
      <div
        className="flex flex-1 flex-col items-center justify-center px-5 md:hidden"
        onTouchStart={handleMobileTouchStart}
        onTouchEnd={handleMobileTouchEnd}
      >
        <div className="relative w-full max-w-[330px]">
          <button
            type="button"
            onClick={() => onSelectProduct(mobileIdx)}
            aria-label={`Open ${activeMobile.name} detail view`}
            className="relative z-10 block w-full cursor-pointer bg-transparent outline-none"
          >
            <div
              ref={mobileImgRef}
              className="relative mx-auto w-full"
              style={{ aspectRatio: "4 / 5", maxHeight: "52vh" }}
            >
              {/* Subtle top rail for mobile */}
              <div
                className="pointer-events-none absolute -left-4 -right-4 z-0 h-[1.5px] bg-[#0A0A0A]/22"
                style={{ top: "3.2%" }}
                aria-hidden="true"
              />
              <img
                src={
                  mobileView === "front"
                    ? activeMobile.frontImage
                    : activeMobile.backImage
                }
                alt={`${activeMobile.name} — ${mobileView} view`}
                draggable={false}
                className="relative z-10 h-full w-full select-none object-contain object-top"
              />
            </div>
          </button>
        </div>

        {/* Active Mobile Product Title */}
        <div className="mt-4 text-center">
          <p className="font-mono text-[10px] tracking-[0.2em] text-[#0A0A0A]/50 uppercase">
            {activeMobile.index} / {String(total).padStart(2, "0")} ·{" "}
            {activeMobile.category}
          </p>
          <h2 className="mt-1 text-lg font-medium tracking-[-0.02em] text-[#0A0A0A]">
            {activeMobile.name}
          </h2>
          <p className="mt-0.5 text-xs text-[#0A0A0A]/60">
            {activeMobile.subtitle} — {activeMobile.price}
          </p>
        </div>

        {/* Mobile Controls */}
        <div className="mt-5 flex items-center gap-3">
          <button
            type="button"
            onClick={() => switchMobile((mobileIdx - 1 + total) % total)}
            aria-label="Previous garment"
            className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#0A0A0A]/20 text-[#0A0A0A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
          </button>

          <div
            className="inline-flex border border-[#0A0A0A]/20 bg-[#F5F2EB]"
            role="group"
            aria-label="Front or back view"
          >
            <button
              type="button"
              onClick={() => setMobileView("front")}
              className={`cursor-pointer px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.16em] uppercase ${
                mobileView === "front"
                  ? "bg-[#0A0A0A] text-[#F5F2EB]"
                  : "text-[#0A0A0A]/65"
              }`}
            >
              Front
            </button>
            <button
              type="button"
              onClick={() => setMobileView("back")}
              className={`cursor-pointer border-l border-[#0A0A0A]/20 px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.16em] uppercase ${
                mobileView === "back"
                  ? "bg-[#0A0A0A] text-[#F5F2EB]"
                  : "text-[#0A0A0A]/65"
              }`}
            >
              Back
            </button>
          </div>

          <button
            type="button"
            onClick={() => switchMobile((mobileIdx + 1) % total)}
            aria-label="Next garment"
            className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#0A0A0A]/20 text-[#0A0A0A]"
          >
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onSelectProduct(mobileIdx)}
          className="mt-4 cursor-pointer border-b border-[#0A0A0A] pb-0.5 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#0A0A0A] uppercase"
        >
          Inspect Piece
        </button>

        {/* Minimal mobile progress bar */}
        <div className="mt-5 h-[1.5px] w-36 overflow-hidden bg-[#0A0A0A]/15">
          <div
            className="h-full bg-[#0A0A0A] transition-all duration-300"
            style={{ width: `${((mobileIdx + 1) / total) * 100}%` }}
          />
        </div>
      </div>
    </section>
  );
}
