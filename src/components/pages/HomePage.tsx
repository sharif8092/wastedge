import { useRates } from "../../RateProvider";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Phone,
  Scale,
  Clock,
  Banknote,
  MapPin,
  Building2,
  CalendarCheck,
  BadgeCheck,
} from "lucide-react";
import { usePageMeta } from "../../hooks/usePageMeta";
import { ScrollReveal } from "../motion/ScrollReveal";
import { TiltCard } from "../motion/TiltCard";
import { HeroExplainerReel } from "../motion/HeroExplainerReel";
import { Interactive3DStage } from "../motion/Interactive3DStage";
import { ScrollProgress } from "../motion/ScrollProgress";
import { StepTimeline } from "../motion/StepTimeline";

const imageStyles: Record<string, string> = {
  "/rates/fridge_sidebyside.png": "pickup-fridge",
  "/rates/washing_front.png": "pickup-washer",
  "/rates/microwave.png": "pickup-microwave",
  "/rates/newspaper.png": "pickup-paper",
  "/rates/window_ac.png": "pickup-window-ac",
  "/rates/fridge_double.png": "pickup-double-fridge",
  "/rates/battery_inverter.png": "pickup-battery"
};

function MintImage({
  src,
  alt,
  large = false,
  popOut = false,
}: {
  src: string;
  alt: string;
  large?: boolean;
  popOut?: boolean;
}) {
  return (
    <div
      className={`mint-frame mx-auto mb-3.5 aspect-[6/5] w-full ${
        large ? "max-w-48" : "max-w-44"
      } ${popOut ? "overflow-visible" : "overflow-hidden"} p-3 sm:p-4 transition-shadow duration-300 group-hover:shadow-[var(--shadow-card-hover)]`}
    >
      <div
        className={`relative size-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          popOut ? "group-hover:scale-110 group-hover:-translate-y-2.5" : "group-hover:scale-105"
        }`}
      >
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className={`pickup-product absolute top-1/2 left-1/2 object-contain ${
            popOut ? "product-pop-shadow" : ""
          } ${imageStyles[src] || "size-full"}`}
        />
      </div>
    </div>
  );
}

export function HomePage() {
  usePageMeta(
    "Wastedge Global Solutions Private Limited | Doorstep Scrap Pickup & Recycling",
    "Schedule free doorstep scrap and old appliance pickup in Delhi NCR with Wastedge Global Solutions Private Limited. Scrap rate estimates, digital weighing, and instant UPI or cash payment.",
    "/"
  );

  const { items, price } = useRates();
  function groupPrice(unit: "kg" | "unit", ...ids:string[]) {
    const list = items.filter(i=>ids.includes(i.id) && i.unit===unit);
    return list.length ? (ids.length>1 ? "Up to " : "") + price(...list.map(i=>i.id)) + "/" + unit : "";
  }
  const split = ["split_ac_1ton", "split_ac_1_5ton", "split_ac_2ton"];
  const windowAC = ["window_ac_1ton", "window_ac_1_5ton", "window_ac_2ton"];
  const [activeStreamIdx, setActiveStreamIdx] = useState(0);

  const collectVisualCategories = [
    {
      title: "Air Conditioners",
      category: "appliances_large",
      sub: "Split AC & Window AC",
      image: "/rates/split_ac.png",
      tag: groupPrice("unit", ...split, ...windowAC),
    },
    {
      title: "Refrigerators",
      category: "appliances_large",
      sub: "Single, Double & Side Fridge",
      image: "/rates/fridge_sidebyside.png",
      tag: groupPrice("unit", "fridge_single", "fridge_double", "fridge_sidebyside"),
    },
    {
      title: "Washing Machines",
      category: "appliances_large",
      sub: "Front, Top & Semi Auto",
      image: "/rates/washing_front.png",
      tag: groupPrice("unit", "washing_front", "washing_top", "washing_semi"),
    },
    {
      title: "Microwave Ovens",
      category: "appliances_large",
      sub: "All Types & Models",
      image: "/rates/microwave.png",
      tag: groupPrice("unit", "microwave"),
    },
    {
      title: "Laptops & E-Waste",
      category: "it_ewaste",
      sub: "Laptop, CPU, TV & Printers",
      image: "/rates/laptop.png",
      tag: groupPrice("unit", "laptop", "computer_cpu", "tablet", "crt_tv", "crt_monitor"),
    },
    {
      title: "Paper, Clothes & More",
      category: "normal",
      sub: "Books, Plastic & Glass",
      image: "/rates/newspaper.png",
      tag: groupPrice("kg", ...items.filter(i => i.category === "normal").map(i => i.id)),
    },
    {
      title: "Metals",
      category: "metals",
      sub: "Brass, Copper & Iron",
      image: "/rates/brass.png",
      tag: groupPrice("kg", ...items.filter(i => i.category === "metals").map(i => i.id)),
    },
  ];

  const simpleSteps = [
    {
      num: "01",
      title: "Book Pickup",
      shortLine: "Choose items and pin your address",
      image: "/illustrations/pickup-van-3d.png",
      alt: "Step 1: Realistic 3D electric scrap pickup mini-truck",
    },
    {
      num: "02",
      title: "Doorstep Weighing",
      shortLine: "Accurate digital scale",
      image: "/illustrations/doorstep-scale-3d.png",
      alt: "Step 2: Realistic 3D digital platform scale illustration",
    },
    {
      num: "03",
      title: "Instant Cash / UPI",
      shortLine: "Paid before we leave",
      image: "/illustrations/process-payout-3d.png",
      alt: "Step 3: Realistic 3D instant cash and UPI payment illustration",
    },
  ];

  const applianceShowcase = [
    [...split], [...windowAC], ["fridge_sidebyside"], ["fridge_double"],
    ["washing_front"], ["microwave"], ["laptop"], ["battery_inverter"],
  ].flatMap((ids,index) => {
    const matches = items.filter(i=>ids.includes(i.id));
    if (!matches.length) return [];
    const item = matches.reduce((a,b)=>a.rate>b.rate?a:b);
    const group = ids.length > 1 && matches.every(i=>i.unit===item.unit);
    return [{
      ...item, name:group ? (index===0 ? "Split AC" : "Window AC") : item.name,
      rate:group ? groupPrice(item.unit,...ids) : groupPrice(item.unit,item.id)
    }];
  });

  const serviceAreas = [
    "South Delhi",
    "East & Central Delhi",
    "West & North Delhi",
    "Noida",
    "Gurugram",
    "Faridabad",
    "Ghaziabad",
  ];

  const trustHighlights = [
    {
      num: "01",
      badge: "₹0 Pickup Fee",
      image: "/illustrations/hero-scene-book-3d.jpg",
      alt: "Studio 3D emerald and white electric scrap pickup mini-truck",
      title: "Free Doorstep Pickup",
      desc: "We collect from your address without a pickup fee.",
    },
    {
      num: "02",
      badge: "Clear pricing",
      image: "/illustrations/hero-scene-payout-3d.jpg",
      alt: "Studio 3D instant UPI and cash payout smartphone with rupee coins",
      title: "Zero Hidden Charges",
      desc: "Review the item rate and final amount with the collector before handover.",
    },
    {
      num: "03",
      badge: "Live weighed",
      image: "/illustrations/weighing-scale-eco-3d.jpg",
      alt: "Eco digital weighing scale with bottle, toaster, and recyclables on lush grass",
      title: "Calibrated Digital Scale",
      desc: "Every kg is weighed live in front of you before payout confirmation.",
    },
    {
      num: "04",
      badge: "Delhi NCR",
      image: "/illustrations/trust-verified-3d.jpg",
      alt: "Studio 3D emerald and brushed silver verification shield",
      title: "Local Support",
      desc: "Speak with our Delhi team from 8:30 AM to 7:30 PM for help with your pickup.",
    },
  ];

  return (
    <main id="main-content" className="bg-white font-sans text-gray-900">
      <ScrollProgress />
      {/* ═══════ 1. DOORSTEP PICKUP (SOFT MINT HERO) ═══════ */}
      <section className="relative overflow-hidden border-b border-brand-green-100 bg-gradient-to-br from-[#f6fcf8] via-[#f2faf5] to-[#eaf7ef]">
        <div aria-hidden="true" className="pointer-events-none absolute top-10 left-[8%] w-72 h-72 rounded-full bg-brand-green-200/35 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute right-[8%] bottom-0 w-96 h-96 rounded-full bg-white/75 blur-3xl" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Short, Clear, Everyday Language + Big Actions */}
            <div className="lg:col-span-6">
              <ScrollReveal>
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-green-700 mb-4">
                  <span className="w-2 h-2 rounded-full bg-brand-green-600" aria-hidden="true" />
                  <span>Free doorstep pickup across Delhi NCR</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold text-gray-900 leading-[1.06] tracking-[-0.025em] font-display">
                  Sell Old Appliances &amp; Scrap{" "}
                  <span className="text-brand-green-700 whitespace-nowrap">From Home.</span>
                </h1>

                <p className="text-base sm:text-lg text-gray-600 mt-5 max-w-lg leading-relaxed font-normal">
                  AC, Fridge, Washing Machine, Microwave, E-Waste &amp; home scrap picked up free with instant UPI or cash payment.
                </p>

                {/* Primary User Actions */}
                <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                  <Link
                    to="/book"
                    className="group inline-flex items-center justify-center gap-2.5 px-7 py-4 bg-brand-green-700 hover:bg-brand-green-800 text-white font-semibold text-base rounded-xl shadow-[var(--shadow-card)] hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)] transition-all duration-300"
                  >
                    <CalendarCheck size={18} className="shrink-0" aria-hidden="true" />
                    <span>Book Free Pickup</span>
                    <ArrowRight size={17} className="group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                  </Link>

                  <Link
                    to="/rates"
                    className="inline-flex items-center justify-center gap-2 px-6 py-4 bg-white border border-gray-300 hover:border-brand-green-700 hover:bg-brand-green-50 hover:text-brand-green-800 text-gray-900 font-semibold text-sm rounded-xl transition-all duration-300"
                  >
                    <span>View Scrap Rates</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>

                <div className="mt-8 pt-6 border-t border-brand-green-200/70 grid grid-cols-3 gap-2 sm:gap-4 text-center sm:text-left">
                  <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-medium text-gray-700">
                    <Scale size={16} className="text-brand-green-700 shrink-0" aria-hidden="true" />
                    <span className="whitespace-nowrap">Digital Scale</span>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-medium text-gray-700">
                    <Banknote size={16} className="text-brand-green-700 shrink-0" aria-hidden="true" />
                    <span className="whitespace-nowrap">Instant Pay</span>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-medium text-gray-700 tabular-nums">
                    <Clock size={16} className="text-brand-green-700 shrink-0" aria-hidden="true" />
                    <span className="whitespace-nowrap">8:30 AM–7:30 PM</span>
                  </div>
                </div>
              </ScrollReveal>
            </div>

            {/* Right: Layered Z-Depth 3D Pickup Reel */}
            <div className="lg:col-span-6">
              <ScrollReveal delay={100} variant="mask">
                <HeroExplainerReel />
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════ 2. PICTURE-FIRST: WHAT YOU CAN SELL (PURE WHITE) ═══════ */}
      <section className="py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-white border-b border-gray-200/80">
        <div className="max-w-7xl mx-auto">
          <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 lg:mb-12">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 font-display tracking-tight">
                What We Pick Up
              </h2>
              <p className="text-gray-600 text-sm sm:text-base mt-2 font-normal">
                Select a category for item prices. Final rates are confirmed at pickup.
              </p>
            </div>
            <Link
              to="/rates"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-brand-green-700 hover:text-brand-green-800 shrink-0"
            >
              <span>View Full Rate List</span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" aria-hidden="true" />
            </Link>
          </ScrollReveal>

          <div className="flex flex-wrap justify-center gap-5">
            {collectVisualCategories.map((cat, idx) => (
              <ScrollReveal key={cat.title} delay={idx * 40} className="w-[calc(50%-0.625rem)] sm:w-[calc(25%-0.9375rem)] lg:flex-1 lg:min-w-0">
                <Link
                  to={`/rates?category=${cat.category}`}
                  className="group block h-full min-w-0 text-center rounded-2xl transition-all duration-300"
                >
                  <MintImage src={cat.image} alt={cat.title} popOut />
                  <h3 className="font-semibold text-sm text-gray-900 leading-snug group-hover:text-brand-green-800 transition-colors">
                    {cat.title}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 font-normal">{cat.sub}</p>
                  {cat.tag && <span className="inline-block mt-2.5 text-xs font-semibold tabular-nums text-brand-green-800 bg-brand-green-50 border border-brand-green-100 px-2.5 py-1 rounded-xl">
                    {cat.tag}
                  </span>}
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ 3. SCROLL-DRIVEN 3 EASY STEPS TIMELINE (COOL NEUTRAL) ═══════ */}
      <section className="py-16 lg:py-20 px-4 sm:px-6 lg:px-8 border-b border-gray-200/80 bg-[#f4f6f5]">
        <div className="max-w-7xl mx-auto">
          <ScrollReveal className="text-center max-w-xl mx-auto mb-10 lg:mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 font-display tracking-tight">
              3 Easy Steps
            </h2>
            <p className="text-gray-600 text-sm sm:text-base mt-2 font-normal">
              Choose your items, confirm your location and get paid at your door.
            </p>
          </ScrollReveal>

          <StepTimeline steps={simpleSteps} />
        </div>
      </section>

      {/* ═══════ 4. MULTI-LAYER 3D STREAM & APPLIANCE MOSAIC (PURE WHITE) ═══════ */}
      <section className="py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive Multi-Layer 3D Visual Stage */}
          <div className="lg:col-span-5">
            <Interactive3DStage activeIndex={activeStreamIdx} onSelectIndex={setActiveStreamIdx} />
          </div>

          {/* Picture Grid for Old Home Appliances */}
          <div className="lg:col-span-7 bg-white border border-gray-200/90 rounded-3xl p-6 sm:p-8 flex flex-col shadow-[var(--shadow-card)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 font-display tracking-tight">
                  Old Appliances &amp; E-Waste
                </h2>
                <p className="text-sm sm:text-base text-gray-600 mt-1.5 font-normal">Safe home removal &amp; best value</p>
              </div>
              <Link
                to="/book"
                className="group inline-flex items-center justify-center gap-2 px-5 py-3 bg-brand-green-700 hover:bg-brand-green-800 text-white font-semibold text-sm rounded-xl transition-all shrink-0"
              >
                <span>Schedule Pickup</span>
                <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5 flex-1 content-between">
              {applianceShowcase.map((item) => (
                <Link
                  key={item.name}
                  to={`/rates?category=${item.category}`}
                  className="flex min-w-0 flex-col items-center rounded-2xl text-center group"
                >
                  <MintImage src={item.image} alt={item.name} popOut />
                  <span className="text-xs font-semibold text-gray-900 leading-snug group-hover:text-brand-green-800 transition-colors">
                    {item.name}
                  </span>
                  <span className="text-xs font-semibold tabular-nums text-brand-green-700 mt-1">{item.rate}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pickup benefits and service areas */}
      <section className="py-16 lg:py-20 px-4 sm:px-6 lg:px-8 border-y border-gray-200/80 bg-[#f4f6f5]">
        <div className="max-w-7xl mx-auto">
          <ScrollReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 lg:mb-12">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-brand-green-50 border border-brand-green-100 text-xs font-semibold uppercase tracking-wider text-brand-green-700 mb-4">
                <span className="w-2 h-2 rounded-full bg-brand-green-400 animate-pulse" aria-hidden="true" />
                <BadgeCheck size={14} className="text-brand-green-700" aria-hidden="true" />
                <span>For homes and businesses</span>
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 font-display tracking-tight leading-[1.12]">
                Why choose Wastedge{" "}
                <span className="text-brand-green-700">in Delhi NCR?</span>
              </h2>
              <p className="text-sm sm:text-base text-gray-600 mt-3 max-w-xl leading-relaxed font-normal">
                Free doorstep collection with zero hidden charges, verified digital weighing, and instant payout before we leave.
              </p>
            </div>

            <div className="group flex items-start gap-3 text-xs sm:text-sm text-gray-700 bg-white shadow-[var(--shadow-card)] border border-gray-200 rounded-2xl px-5 py-4 hover:-translate-y-0.5 hover:border-brand-green-300 transition-all duration-300 shrink-0">
              <span className="w-9 h-9 rounded-xl bg-brand-green-50 border border-brand-green-100 text-brand-green-700 flex items-center justify-center shrink-0">
                <MapPin size={17} aria-hidden="true" />
              </span>
              <div>
                <span className="font-semibold text-gray-900 block leading-tight">Registered Office</span>
                <span className="text-gray-600 text-xs mt-1 block font-normal">
                  B-4, Hari Nagar Part-2, Badarpur, South Delhi - 110044
                </span>
              </div>
            </div>
          </ScrollReveal>

          {/* Pickup benefits */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {trustHighlights.map((item, idx) => (
              <ScrollReveal key={item.title} delay={idx * 90} className="h-full">
                <TiltCard maxTilt={6} className="h-full">
                  <article className="group relative h-full overflow-hidden bg-white border border-gray-200/90 rounded-3xl p-4 sm:p-5 flex flex-col shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:border-brand-green-200 hover:shadow-[var(--shadow-card-hover)]">
                    {/* Unified Full-Bleed 4:3 Studio 3D Scene */}
                    <div className="mint-frame relative aspect-[4/3] w-full overflow-hidden mb-5">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 -left-full w-2/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/45 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[320%] z-20"
                      />

                      <span className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-xl bg-white/92 backdrop-blur-sm border border-brand-green-100 text-xs font-mono font-semibold text-brand-green-800 shadow-xs">
                        {item.num}
                      </span>

                      <span className="absolute bottom-3 right-3 z-20 px-2.5 py-1 rounded-xl bg-white/95 border border-brand-green-100 text-brand-green-800 text-xs font-semibold tracking-wide shadow-xs transition-transform duration-300 group-hover:scale-105">
                        {item.badge}
                      </span>

                      <img
                        src={item.image}
                        alt={item.alt}
                        loading="lazy"
                        className="size-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.08]"
                      />
                    </div>

                    <h3 className="text-lg font-bold text-gray-900 font-display leading-snug group-hover:text-brand-green-700 transition-colors duration-300">
                      {item.title}
                    </h3>
                    <p className="text-sm text-gray-600 mt-2 leading-relaxed flex-1 font-normal">
                      {item.desc}
                    </p>

                    <div
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-green-300 via-brand-green-400 to-brand-green-500 scale-x-0 origin-left transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
                    />
                  </article>
                </TiltCard>
              </ScrollReveal>
            ))}
          </div>

          {/* Service areas */}
          <ScrollReveal delay={120}>
            <div className="flex flex-wrap items-center gap-2 bg-white shadow-[var(--shadow-card)] border border-gray-200 rounded-2xl px-4 py-3.5">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-green-700 whitespace-nowrap shrink-0 mr-1">
                <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-green-300 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-brand-green-400" />
                </span>
                <span>Delhi NCR</span>
              </span>

              {serviceAreas.map((area) => (
                <span
                  key={area}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-brand-green-50 border border-brand-green-100 text-xs font-medium text-brand-green-800 whitespace-nowrap"
                >
                  <MapPin size={12} className="shrink-0 opacity-80" aria-hidden="true" />
                  <span>{area}</span>
                </span>
              ))}

              <a
                href="tel:+919650466229"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-brand-green-700 hover:bg-brand-green-800 text-white text-xs font-bold tabular-nums whitespace-nowrap shrink-0 transition-all duration-200 hover:-translate-y-0.5 xl:ml-auto"
              >
                <Phone size={12} aria-hidden="true" />
                <span>+91 96504 66229</span>
              </a>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ═══════ 6. COMMERCIAL SCRAP PICKUP BANNER (COOL NEUTRAL) ═══════ */}
      <div className="px-4 sm:px-6 lg:px-8 py-12 lg:py-16 bg-[#f4f6f5] border-b border-gray-200/80">
        <ScrollReveal className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 p-6 sm:p-8 rounded-3xl border border-gray-200/90 bg-white shadow-[var(--shadow-card)]">
            <div className="flex items-start gap-4">
              <span className="w-12 h-12 shrink-0 rounded-2xl bg-brand-green-700 text-white flex items-center justify-center">
                <Building2 size={24} aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-green-700">
                  For Industries &amp; Businesses
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 font-display tracking-tight mt-1">
                  Commercial Scrap Pickup
                </h2>
                <p className="text-sm sm:text-base text-gray-600 mt-1.5 font-normal">
                  Reliable bulk scrap collection for factories, offices, warehouses, and commercial spaces.
                </p>
              </div>
            </div>
            <Link
              to="/book?type=commercial"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-brand-green-700 text-white text-sm font-semibold hover:bg-brand-green-800 transition-colors shrink-0"
            >
              Schedule Commercial Pickup
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </ScrollReveal>
      </div>

      {/* ═══════ 7. FAQ: BEFORE YOUR PICKUP (PURE WHITE) ═══════ */}
      <section aria-labelledby="pickup-questions" className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 grid lg:grid-cols-[2fr_3fr] gap-8 lg:gap-16">
          <div>
            <h2 id="pickup-questions" className="text-3xl sm:text-4xl font-bold text-gray-900 font-display tracking-tight">
              Before your pickup
            </h2>
            <p className="mt-3 text-sm sm:text-base text-gray-600 max-w-sm leading-relaxed font-normal">
              Not sure we take your item? Send a photo on WhatsApp and ask our team.
            </p>
            <a
              href="https://wa.me/919650466229?text=Can%20you%20collect%20this%20item%3F"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex gap-2 items-center rounded-xl bg-brand-green-50 border border-brand-green-200 text-brand-green-800 font-semibold text-sm px-5 py-3 hover:bg-brand-green-100 transition-colors"
            >
              Ask on WhatsApp <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
          <div className="divide-y divide-gray-200 border-y border-gray-200">
            {[
              ["Is the estimated payout final?", "The estimate uses the listed rate. Your collector checks the material, condition and actual weight or piece count with you before confirming the amount."],
              ["Can I sell multiple items in one pickup?", "Yes. On the booking page, choose a category, add your items and switch categories to add more to the same basket."],
              ["How do I set the right pickup location?", "At the pickup address, allow location access and check the pin on the map. If you are booking from somewhere else, set the pin at the pickup building and include your flat number and a nearby landmark."],
              ["How do I get paid?", "Choose UPI or cash. Check the amount and confirm you have received it before the collector leaves."],
              ["How should I prepare old phones and laptops?", "Back up your files, sign out of your accounts, erase personal data and remove SIM and memory cards before handing over your devices."],
            ].map(([question, answer]) => (
              <details key={question} className="group">
                <summary className="flex list-none items-center justify-between gap-4 cursor-pointer py-5 text-base font-semibold text-gray-900 [&::-webkit-details-marker]:hidden">
                  {question}<span aria-hidden="true" className="text-brand-green-700 text-2xl font-normal transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="text-sm sm:text-base leading-relaxed text-gray-600 pb-5 pr-4 font-normal">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <div className="fixed bottom-3 left-3 right-3 z-40 md:hidden flex gap-2 p-2 bg-white/95 backdrop-blur-md border border-gray-200 rounded-2xl shadow-[0_12px_40px_rgba(10,15,12,0.18)]">
        <Link
          to="/book"
          className="flex-1 py-3.5 rounded-xl bg-brand-green-700 text-white text-sm font-bold flex items-center justify-center gap-2"
        >
          <CalendarCheck size={16} aria-hidden="true" />
          Book Free Pickup
        </Link>
        <a
          href="https://wa.me/919650466229"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp Wastedge"
          className="w-12 rounded-xl bg-brand-green-50 border border-brand-green-200 text-brand-green-800 flex items-center justify-center"
        >
          <Phone size={18} aria-hidden="true" />
        </a>
      </div>
    </main>
  );
}
