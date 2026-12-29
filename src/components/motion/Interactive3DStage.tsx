import { useRates } from "../../RateProvider";
import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

interface RecoveryLayer {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  materials: string;
  rateId: string;
  asset: string;
}

const RECOVERY_LAYERS: RecoveryLayer[] = [
  {
    id: "appliances_large",
    code: "01",
    title: "Home appliances",
    subtitle: "Not sure how many tons your AC is? Check the sticker on the side of the unit.",
    materials: "2-ton split AC",
    rateId: "split_ac_2ton",
    asset: "/rates/split_ac.png",
  },
  {
    id: "it_ewaste",
    code: "02",
    title: "Laptops & electronics",
    subtitle: "We pick up laptops even if they no longer switch on. Remove your personal data before pickup.",
    materials: "Old laptop",
    rateId: "laptop",
    asset: "/rates/laptop.png",
  },
  {
    id: "metals",
    code: "03",
    title: "Metal scrap",
    subtitle: "Keep brass, copper and iron separate. Each metal has a different rate per kilo.",
    materials: "Brass",
    rateId: "brass",
    asset: "/rates/brass.png",
  },
];

interface Interactive3DStageProps {
  activeIndex?: number;
  onSelectIndex?: (idx: number) => void;
}

export function Interactive3DStage({ activeIndex, onSelectIndex }: Interactive3DStageProps) {
  const { items, price } = useRates();
  const stageRef = useRef<HTMLDivElement>(null);
  const [internalIndex, setInternalIndex] = useState(0);
  const [pointerTilt, setPointerTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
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
    setPointerTilt({
      rx: -py * 10,
      ry: px * 12,
      gx: (px + 0.5) * 100,
      gy: (py + 0.5) * 100,
    });
  };

  const handlePointerLeave = () => {
    setPointerTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  const layers = RECOVERY_LAYERS.filter(layer => items.some(i => i.id === layer.rateId && i.category === layer.id));
  const active = layers[selected] || layers[0];
  if (!active) return null;
  const product = items.find(i => i.id === active.rateId)!;
  const label = product.row?.card_details ? product.name : active.materials;

  return (
    <div
      ref={stageRef}
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      className="h-full flex flex-col bg-white border border-gray-200/90 rounded-3xl p-6 sm:p-8 shadow-[var(--shadow-card)] transition-shadow duration-300 hover:shadow-[var(--shadow-card-hover)]"
    >
      {/* Header & Tabs */}
      <div className="flex flex-wrap sm:flex-nowrap items-start sm:items-center justify-between gap-4 border-b border-gray-200 pb-4 mb-6">
        <div className="min-w-0">
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-green-700 block">
            Popular scrap rates
          </span>
          <h3 className="text-lg font-bold text-gray-900 font-display mt-0.5 leading-snug min-h-[2.75rem] sm:min-h-[3.1rem] flex items-center">
            {active.title}
          </h3>
        </div>
        <div className="flex items-center gap-1.5 shrink-0" role="tablist" aria-label="Scrap categories">
          {layers.map((layer, idx) => (
            <button
              key={layer.id}
              type="button"
              role="tab"
              aria-label={layer.title}
              aria-selected={active === layer}
              onClick={() => setSelected(idx)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold transition-all cursor-pointer ${
                active === layer
                  ? "bg-brand-green-700 text-white shadow-xs"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900"
              }`}
            >
              {layer.code}
            </button>
          ))}
        </div>
      </div>

      {/* Multi-Layer True preserve-3d Parallax Stage */}
      <div
        className="relative flex-1 min-h-[16rem] flex items-center justify-center overflow-visible"
        style={reducedMotion ? undefined : { perspective: "1100px" }}
      >
        <div
          style={
            reducedMotion
              ? undefined
              : {
                  transform: `rotateX(${pointerTilt.rx.toFixed(2)}deg) rotateY(${(
                    pointerTilt.ry + scrollAngle * 0.55
                  ).toFixed(2)}deg)`,
                  transformStyle: "preserve-3d",
                }
          }
          className="relative size-full rounded-2xl border border-brand-green-100/90 bg-linear-to-br from-[#f9fefb] via-[#e8faef] to-[#d5f5e2] flex items-center justify-center px-4 pt-4 pb-16 sm:pb-16 transition-transform duration-200 ease-out"
        >
          {/* Layer 1: Cursor-Tracking Radial Spotlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300"
            style={{
              background: `radial-gradient(240px circle at ${pointerTilt.gx}% ${pointerTilt.gy}%, rgba(255,255,255,0.85), transparent 65%)`,
            }}
          />

          {/* Layer 2: Floating Halo Ring (translateZ 18px) */}
          <div
            aria-hidden="true"
            style={reducedMotion ? undefined : { transform: "translateZ(18px)" }}
            className="pointer-events-none absolute w-44 h-44 sm:w-52 sm:h-52 rounded-full border border-dashed border-brand-green-400/50"
          />

          {/* Layer 3: Popped-Out 3D Appliance (translateZ 42px) */}
          <div
            style={reducedMotion ? undefined : { transform: "translateZ(42px)" }}
            className="relative z-10 w-48 h-40 sm:w-56 sm:h-44"
          >
            <img
              key={active.id}
              src={product.image}
              alt={label}
              className="pickup-product product-pop-shadow absolute top-1/2 left-1/2 size-full object-contain animate-zoom-in"
            />
          </div>

          {/* Layer 4: Elevated Floating Price Pill (translateZ 58px) */}
          <div
            style={reducedMotion ? undefined : { transform: "translateZ(58px)" }}
            className="absolute bottom-3.5 left-3.5 right-3.5 z-20 flex items-center justify-between gap-2 bg-white/95 backdrop-blur-md border border-brand-green-100 rounded-xl px-4 py-2.5 text-xs shadow-[var(--shadow-card)]"
          >
            <span className="font-semibold text-brand-green-800">{label}</span>
            <span className="font-bold text-gray-900 tabular-nums shrink-0 whitespace-nowrap">
              {price(active.rateId)}{product.unit === "kg" ? "/kg" : " each"}
            </span>
          </div>
        </div>
      </div>

      {/* Caption & Direct Action */}
      <div className="mt-6 flex items-center justify-between gap-4">
        <p className="text-sm text-gray-600 leading-relaxed font-normal">{product.note || active.subtitle}</p>
        <Link
          to={`/rates?category=${active.id}`}
          aria-label={`View rates for ${active.title.toLowerCase()}`}
          className="shrink-0 w-10 h-10 rounded-xl border border-gray-200 hover:border-brand-green-700 hover:bg-brand-green-50 flex items-center justify-center text-gray-700 hover:text-brand-green-700 transition-colors"
        >
          <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
