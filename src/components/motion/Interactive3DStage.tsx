import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

interface RecoveryLayer {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  materials: string;
  benchmark: string;
  asset: string;
}

const RECOVERY_LAYERS: RecoveryLayer[] = [
  {
    id: "appliances",
    code: "01",
    title: "ACs, Fridges, Washers & Microwave",
    subtitle: "Window & Split ACs, single/double/side-by-side fridges, washing machines, and microwaves.",
    materials: "Split AC • Fridge • Washing Machine • Microwave",
    benchmark: "Up to ₹7,500 / unit",
    asset: "/rates/split_ac.png",
  },
  {
    id: "ewaste",
    code: "02",
    title: "Laptops, CPU & Other E-Waste",
    subtitle: "Old laptops, desktop CPUs, monitors, TVs, printers, tablets, and inverter batteries.",
    materials: "Laptop • CPU • TV / Monitor • Battery",
    benchmark: "Up to ₹700 / unit",
    asset: "/rates/laptop.png",
  },
  {
    id: "metals_paper",
    code: "03",
    title: "Metals, Paper & Household Scrap",
    subtitle: "Copper, brass, aluminium, iron, newspapers, office paper, cartons, and recyclable plastics.",
    materials: "Copper • Brass • Newspaper • Cardboard",
    benchmark: "Up to ₹505 / kg",
    asset: "/rates/copper.svg",
  },
];

interface Interactive3DStageProps {
  activeIndex?: number;
  onSelectIndex?: (idx: number) => void;
}

export function Interactive3DStage({ activeIndex, onSelectIndex }: Interactive3DStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [internalIndex, setInternalIndex] = useState(0);
  const [pointerTilt, setPointerTilt] = useState({ rx: 0, ry: 0 });
  const [scrollAngle, setScrollAngle] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const selected = activeIndex !== undefined ? activeIndex : internalIndex;
  const setSelected = (idx: number) => {
    setInternalIndex(idx);
    onSelectIndex?.(idx);
  };

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);

    if (mq.matches) return () => mq.removeEventListener("change", onChange);

    let raf = 0;
    const updateScroll = () => {
      raf = 0;
      if (!stageRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
      setScrollAngle((progress - 0.5) * 14);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      mq.removeEventListener("change", onChange);
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || window.matchMedia("(pointer: coarse)").matches || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setPointerTilt({ rx: -py * 8, ry: px * 10 });
  };

  const handlePointerLeave = () => {
    setPointerTilt({ rx: 0, ry: 0 });
  };

  const active = RECOVERY_LAYERS[selected] || RECOVERY_LAYERS[0];

  return (
    <div
      ref={stageRef}
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 shadow-xs"
    >
      {/* Header & Tabs */}
      <div className="flex items-center justify-between gap-4 border-b border-gray-200 pb-4 mb-6">
        <div>
          <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-brand-green-700 block">
            Interactive 3D Stream View
          </span>
          <h3 className="text-lg font-extrabold text-gray-900 font-display mt-0.5">{active.title}</h3>
        </div>
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Material recovery streams">
          {RECOVERY_LAYERS.map((layer, idx) => (
            <button
              key={layer.id}
              type="button"
              role="tab"
              aria-selected={selected === idx}
              onClick={() => setSelected(idx)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
                selected === idx
                  ? "bg-brand-green-700 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900"
              }`}
            >
              {layer.code}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive 3D Visual Stage */}
      <div className="relative h-56 sm:h-64 rounded-2xl bg-gradient-to-br from-gray-50 via-white to-brand-green-50/50 border border-gray-200/80 flex items-center justify-center overflow-hidden">
        <div
          className="w-40 h-40 rounded-full border border-dashed border-brand-green-300/70 absolute pointer-events-none"
          aria-hidden="true"
        />
        <div
          style={
            reducedMotion
              ? undefined
              : {
                  transform: `perspective(1000px) rotateX(${pointerTilt.rx.toFixed(2)}deg) rotateY(${(
                    pointerTilt.ry + scrollAngle
                  ).toFixed(2)}deg)`,
                  transformStyle: "preserve-3d",
                }
          }
          className="relative z-10 w-36 h-36 sm:w-44 sm:h-44 flex items-center justify-center transition-transform duration-200 ease-out"
        >
          <img
            key={active.id}
            src={active.asset}
            alt={active.title}
            className="w-full h-full object-contain drop-shadow-[0_14px_22px_rgba(10,15,12,0.14)] animate-zoom-in"
          />
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 bg-white/95 border border-gray-200 rounded-xl px-3.5 py-2 text-xs">
          <span className="font-mono font-bold text-brand-green-700 truncate">
            Stream {active.code} — {active.materials}
          </span>
          <span className="font-mono font-extrabold text-gray-900 shrink-0">{active.benchmark}</span>
        </div>
      </div>

      {/* Caption & Direct Action */}
      <div className="mt-5 flex items-center justify-between gap-4">
        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{active.subtitle}</p>
        <Link
          to="/rates"
          aria-label="Explore scrap rates"
          className="shrink-0 w-9 h-9 rounded-xl border border-gray-200 hover:border-brand-green-600 flex items-center justify-center text-gray-700 hover:text-brand-green-700 transition-colors"
        >
          <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
