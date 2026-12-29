import React, { useEffect, useRef, useState } from "react";
import { Play, Pause, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

interface ReelScene {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  heroGraphic: string;
  thumbGraphic: string;
  heroAlt: string;
  propsImages: { src: string; label: string }[];
  highlightText: string;
}

const SCENES: ReelScene[] = [
  {
    id: "book",
    step: "01",
    title: "Select AC, Fridge, E-Waste or Scrap",
    subtitle: "Choose your items and mark your pickup address on the map.",
    heroGraphic: "/illustrations/hero-scene-book-3d.jpg",
    thumbGraphic: "/illustrations/pickup-van-3d.png",
    heroAlt: "Studio 3D scene of electric emerald and white scrap pickup mini-truck with cardboard and newspaper bundles",
    propsImages: [
      { src: "/rates/split_ac.png", label: "ACs" },
      { src: "/rates/fridge_sidebyside.png", label: "Fridges" },
      { src: "/rates/washing_front.png", label: "Washers" },
    ],
    highlightText: "Free Doorstep Slot",
  },
  {
    id: "weigh",
    step: "02",
    title: "Pickup & Inspection at Door",
    subtitle: "Check the item count and digital scale reading with your collector.",
    heroGraphic: "/illustrations/hero-scene-weigh-3d.jpg",
    thumbGraphic: "/illustrations/doorstep-scale-3d.png",
    heroAlt: "Studio 3D scene of stainless steel digital weighing scale displaying 12.50 with cardboard bundle and brass weight",
    propsImages: [
      { src: "/rates/washing_front.png", label: "Washers" },
      { src: "/rates/microwave.png", label: "Microwave" },
      { src: "/rates/laptop.png", label: "E-Waste" },
    ],
    highlightText: "100% Fair Pricing",
  },
  {
    id: "paid",
    step: "03",
    title: "Instant UPI or Cash Payout",
    subtitle: "Money sent immediately before our crew leaves",
    heroGraphic: "/illustrations/hero-scene-payout-3d.jpg",
    thumbGraphic: "/illustrations/process-payout-3d.png",
    heroAlt: "Studio 3D scene of smartphone with emerald checkmark button, banknote bundle, and gold rupee coins",
    propsImages: [
      { src: "/rates/laptop.png", label: "E-Waste" },
      { src: "/rates/battery_inverter.png", label: "Batteries" },
      { src: "/illustrations/service-circular-3d.svg", label: "Eco Safe" },
    ],
    highlightText: "Paid on the Spot",
  },
];

export function HeroExplainerReel() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, px: 0, py: 0 });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    if (mq.matches) setIsPlaying(false);
    const onChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      if (e.matches) setIsPlaying(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!isPlaying || reducedMotion) return;
    const timer = window.setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % SCENES.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [isPlaying, reducedMotion]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || window.matchMedia("(pointer: coarse)").matches || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 4.5, ry: px * 5.5, px, py });
  };

  const handleMouseLeave = () => setTilt({ rx: 0, ry: 0, px: 0, py: 0 });

  const current = SCENES[sceneIdx];

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative"
      style={reducedMotion ? undefined : { perspective: "1200px" }}
    >
      {/* Floating Layered Z-Depth Micro-Chips (Desktop) */}
      <div
        aria-hidden="true"
        style={
          reducedMotion
            ? undefined
            : {
                transform: `translate3d(${(-tilt.px * 22).toFixed(1)}px, ${(-tilt.py * 16).toFixed(1)}px, 48px)`,
              }
        }
        className="pointer-events-none hidden lg:flex items-center gap-2 absolute -top-4 -left-5 z-30 px-3.5 py-2 rounded-2xl bg-white/95 backdrop-blur-md border border-brand-green-200/80 shadow-[var(--shadow-card-hover)] transition-transform duration-300 ease-out"
      >
        <span className="w-2 h-2 rounded-full bg-brand-green-500 animate-pulse" />
        <span className="text-xs font-medium text-gray-600">Split AC</span>
        <span className="text-xs font-semibold text-gray-900 tabular-nums">Up to ₹7,500</span>
      </div>

      <div
        aria-hidden="true"
        style={
          reducedMotion
            ? undefined
            : {
                transform: `translate3d(${(tilt.px * 26).toFixed(1)}px, ${(tilt.py * 18).toFixed(1)}px, 56px)`,
              }
        }
        className="pointer-events-none hidden lg:flex items-center gap-2 absolute top-[38%] -right-6 z-30 px-3.5 py-2 rounded-2xl bg-white/95 backdrop-blur-md border border-brand-green-200/80 shadow-[var(--shadow-card-hover)] transition-transform duration-300 ease-out"
      >
        <span className="w-2 h-2 rounded-full bg-brand-orange-500" />
        <span className="text-xs font-medium text-gray-600">Copper</span>
        <span className="text-xs font-semibold text-gray-900 tabular-nums">₹505/kg</span>
      </div>

      <div
        style={
          reducedMotion
            ? undefined
            : {
                transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
                transformStyle: "preserve-3d",
              }
        }
        className="relative bg-white border border-gray-200/90 rounded-3xl overflow-hidden shadow-[var(--shadow-card-hover)] transition-transform duration-300 ease-out"
      >
      <div className="absolute top-3.5 right-3.5 z-20">
        <button
          type="button"
          onClick={() => setIsPlaying((p) => !p)}
          aria-label={isPlaying ? "Pause visual guide" : "Play visual guide"}
          className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-white/60 bg-black/45 backdrop-blur-md text-white hover:bg-black/65 transition-colors cursor-pointer"
        >
          {isPlaying ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
        </button>
      </div>

      {/* Main Visual Motion Viewport */}
      <div className="relative bg-white">
        <div className="transition-transform duration-300 ease-out">
          {/* Full-Bleed Studio 3D Scene Frame */}
          <div className="relative aspect-[4/3] sm:aspect-auto sm:h-[26rem] flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#f4fbf6] to-[#e2f5e8]">
            {SCENES.map((scene, idx) => (
              <img
                key={scene.id}
                src={scene.heroGraphic}
                alt={idx === sceneIdx ? scene.heroAlt : ""}
                aria-hidden={idx !== sceneIdx}
                loading="eager"
                className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-300 ease-out ${
                  idx === sceneIdx
                    ? "opacity-100 scale-100 z-[1]"
                    : "opacity-0 scale-[0.98] pointer-events-none z-0"
                }`}
              />
            ))}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-20 bg-gradient-to-t from-black/10 to-transparent"
            />

            <span className="absolute left-4 bottom-4 z-10 px-3 py-1.5 rounded-xl bg-white/92 backdrop-blur-md border border-white/80 shadow-xs text-xs font-semibold text-brand-green-800 tabular-nums">
              <span className="font-mono">{current.step}</span> / 03
            </span>
            <Link
              to="/book"
              className="absolute right-4 bottom-4 z-10 w-11 h-11 rounded-xl bg-brand-green-700 hover:bg-brand-green-800 text-white flex items-center justify-center shadow-lg transition-all hover:scale-105"
              aria-label="Book pickup now"
            >
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom 3-Scene Picture Switcher */}
      <div
        className="grid grid-cols-3 border-t border-gray-200 bg-gray-50 divide-x divide-gray-200"
        role="tablist"
        aria-label="Pickup workflow scenes"
      >
        {SCENES.map((scene, idx) => {
          const isActive = idx === sceneIdx;
          return (
            <button
              key={scene.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                setSceneIdx(idx);
                setIsPlaying(false);
              }}
              className={`px-2 py-3 sm:p-3.5 flex items-center justify-center gap-1.5 sm:gap-2.5 text-left transition-colors cursor-pointer ${
                isActive ? "bg-white border-t-2 border-t-brand-green-700" : "hover:bg-gray-100/80"
              }`}
            >
              <img src={scene.thumbGraphic} alt="" aria-hidden="true" className="w-6 h-6 sm:w-7 sm:h-7 object-contain shrink-0" />
              <div className="min-w-0">
                <span className="text-xs font-mono font-semibold text-brand-green-700 block leading-none">
                  {scene.step}
                </span>
                <span
                  className={`text-xs font-semibold block whitespace-nowrap mt-0.5 ${
                    isActive ? "text-gray-900" : "text-gray-600"
                  }`}
                >
                  {scene.id === "book" ? "Book" : scene.id === "weigh" ? "Weigh" : (
                    <>
                      <span className="sm:hidden">Paid</span>
                      <span className="hidden sm:inline">Get Paid</span>
                    </>
                  )}
                </span>
              </div>
            </button>
          );
        })}
      </div>
      </div>
    </div>
  );
}
