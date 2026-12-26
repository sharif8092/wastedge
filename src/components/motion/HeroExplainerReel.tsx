import React, { useEffect, useRef, useState } from "react";
import { Play, Pause, CheckCircle2, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

interface ReelScene {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  heroGraphic: string;
  heroAlt: string;
  propsImages: { src: string; label: string }[];
  highlightText: string;
}

const SCENES: ReelScene[] = [
  {
    id: "book",
    step: "01",
    title: "Select AC, Fridge, E-Waste or Scrap",
    subtitle: "Pick appliances, laptops, microwave, or scrap in 30 seconds",
    heroGraphic: "/illustrations/pickup-van-3d.png",
    heroAlt: "Realistic 3D electric scrap pickup mini-truck",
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
    subtitle: "Zero guesswork — verified unit & digital weight check at home",
    heroGraphic: "/illustrations/doorstep-scale-3d.png",
    heroAlt: "Realistic 3D stainless steel digital weighing scale",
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
    heroGraphic: "/illustrations/process-payout-3d.png",
    heroAlt: "Realistic 3D instant rupee UPI and cash payout illustration",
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
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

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
    setTilt({ rx: -py * 5, ry: px * 6 });
  };

  const handleMouseLeave = () => setTilt({ rx: 0, ry: 0 });

  const current = SCENES[sceneIdx];

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-[0_20px_60px_rgba(10,15,12,0.06)]"
    >
      {/* Top Film Bar */}
      <div className="px-5 py-3.5 border-b border-gray-200 bg-gray-50 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`w-2 h-2 rounded-full ${isPlaying ? "bg-brand-green-600 animate-pulse" : "bg-gray-400"}`}
            aria-hidden="true"
          />
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-gray-700">
            How Pickup Works • Visual Guide
          </span>
        </div>
        <button
          type="button"
          onClick={() => setIsPlaying((p) => !p)}
          aria-label={isPlaying ? "Pause visual guide" : "Play visual guide"}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-gray-200 bg-white text-[11px] font-bold text-gray-700 hover:border-gray-400 transition-colors cursor-pointer"
        >
          {isPlaying ? <Pause size={12} aria-hidden="true" /> : <Play size={12} aria-hidden="true" />}
          <span>{isPlaying ? "Playing" : "Paused"}</span>
        </button>
      </div>

      {/* Main Visual Motion Viewport */}
      <div className="relative p-6 sm:p-8 bg-white bg-eco-grid">
        <div
          style={
            reducedMotion
              ? undefined
              : {
                  transform: `perspective(1100px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
                  transformStyle: "preserve-3d",
                }
          }
          className="transition-transform duration-300 ease-out"
        >
          {/* Floating Visual Frame */}
          <div className="relative h-56 sm:h-64 rounded-2xl bg-gradient-to-br from-brand-green-50/70 via-white to-gray-50 border border-gray-200/90 flex items-center justify-center overflow-hidden p-4">
            <div
              className="absolute w-48 h-48 sm:w-56 sm:h-56 rounded-full border border-brand-green-200/60"
              aria-hidden="true"
            />

            <div className="relative z-10 flex items-center justify-center gap-4 sm:gap-7 w-full">
              <div
                key={`${current.id}-p1`}
                className="hidden sm:flex w-16 h-16 rounded-2xl bg-white border border-gray-200 p-2 shadow-sm items-center justify-center animate-float-slow"
              >
                <img src={current.propsImages[0].src} alt="" aria-hidden="true" className="w-full h-full object-contain" />
              </div>

              <div
                key={`${current.id}-main`}
                className="w-40 h-36 sm:w-48 sm:h-44 rounded-2xl bg-white border border-brand-green-200 p-3 shadow-md flex items-center justify-center animate-zoom-in"
              >
                <img src={current.heroGraphic} alt={current.heroAlt} className="w-full h-full object-contain" />
              </div>

              <div
                key={`${current.id}-p2`}
                className="hidden sm:flex w-16 h-16 rounded-2xl bg-white border border-gray-200 p-2 shadow-sm items-center justify-center animate-float-delayed"
              >
                <img src={current.propsImages[1].src} alt="" aria-hidden="true" className="w-full h-full object-contain" />
              </div>
            </div>

            <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-900 text-white text-[11px] font-mono font-bold">
              <span>STEP {current.step} / 03</span>
            </div>

            <div className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-brand-green-200 text-brand-green-800 text-xs font-bold shadow-xs">
              <CheckCircle2 size={13} className="text-brand-green-700" aria-hidden="true" />
              <span>{current.highlightText}</span>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-lg sm:text-xl font-extrabold text-gray-900 font-display">{current.title}</h3>
              <p className="text-xs sm:text-sm text-gray-600 mt-0.5">{current.subtitle}</p>
            </div>
            <Link
              to="/book"
              className="shrink-0 w-10 h-10 rounded-xl bg-brand-green-700 hover:bg-brand-green-800 text-white flex items-center justify-center transition-colors"
              aria-label="Book pickup now"
            >
              <ArrowRight size={17} aria-hidden="true" />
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
              className={`p-3 flex items-center justify-center gap-2.5 text-left transition-colors cursor-pointer ${
                isActive ? "bg-white border-t-2 border-t-brand-green-700" : "hover:bg-gray-100/80"
              }`}
            >
              <img src={scene.heroGraphic} alt="" aria-hidden="true" className="w-7 h-7 object-contain shrink-0" />
              <div className="min-w-0">
                <span className="text-[10px] font-mono font-bold text-brand-green-700 block leading-none">
                  {scene.step}
                </span>
                <span
                  className={`text-xs font-bold block truncate mt-0.5 ${
                    isActive ? "text-gray-900" : "text-gray-600"
                  }`}
                >
                  {scene.id === "book" ? "Book" : scene.id === "weigh" ? "Weigh" : "Get Paid"}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
