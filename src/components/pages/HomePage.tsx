import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Phone, Scale, Clock, Banknote, MapPin, MessageCircle, Building2 } from "lucide-react";
import { usePageMeta } from "../../hooks/usePageMeta";
import { ScrollReveal } from "../motion/ScrollReveal";
import { TiltCard } from "../motion/TiltCard";
import { HeroExplainerReel } from "../motion/HeroExplainerReel";
import { Interactive3DStage } from "../motion/Interactive3DStage";

const imageStyles: Record<string, string> = {
  "/rates/split_ac.png": "pickup-ac",
  "/rates/fridge_sidebyside.png": "pickup-fridge",
  "/rates/washing_front.png": "pickup-washer",
  "/rates/microwave.png": "pickup-microwave",
  "/rates/newspaper.png": "pickup-paper",
  "/rates/window_ac.png": "pickup-window-ac",
  "/rates/fridge_double.png": "pickup-double-fridge",
  "/rates/battery_inverter.png": "pickup-battery"
};

function MintImage({ src, alt, large = false }: { src: string; alt: string; large?: boolean }) {
  return (
    <div className={`mx-auto mb-4 aspect-[6/5] w-full ${large ? "max-w-56" : "max-w-44"} overflow-hidden rounded-[22px] border border-white bg-linear-to-br from-[#fafffc] via-[#e8faef] to-[#d5f8e2] p-3 sm:p-4 shadow-[0_8px_16px_rgba(21,76,45,0.08)]`}>
      <div className="relative size-full transition-transform duration-300 group-hover:scale-105">
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className={`pickup-product absolute top-1/2 left-1/2 object-contain ${imageStyles[src] || "size-full"}`}
        />
      </div>
    </div>
  );
}

export function HomePage() {
  usePageMeta(
    "Wastedge Global Solutions PVT. LTD. | Doorstep Scrap Pickup & Recycling",
    "Schedule free doorstep scrap and old appliance pickup in Delhi NCR with Wastedge Global Solutions PVT. LTD. Live scrap rates, digital weighing, and instant UPI or cash payment.",
    "/"
  );

  const [activeStreamIdx, setActiveStreamIdx] = useState(0);

  const collectVisualCategories = [
    {
      title: "Air Conditioners",
      category: "appliances_large",
      sub: "Split AC & Window AC",
      image: "/rates/split_ac.png",
      tag: "Up to ₹7,500",
    },
    {
      title: "Refrigerators",
      category: "appliances_large",
      sub: "Single, Double & Side Fridge",
      image: "/rates/fridge_sidebyside.png",
      tag: "Up to ₹3,000",
    },
    {
      title: "Washing Machines",
      category: "appliances_large",
      sub: "Front, Top & Semi Auto",
      image: "/rates/washing_front.png",
      tag: "Up to ₹1,700",
    },
    {
      title: "Microwave Ovens",
      category: "appliances_large",
      sub: "All Types & Models",
      image: "/rates/microwave.png",
      tag: "₹500 / unit",
    },
    {
      title: "Laptops & E-Waste",
      category: "it_ewaste",
      sub: "Laptop, CPU, TV & Printers",
      image: "/rates/laptop.png",
      tag: "Up to ₹700+",
    },
    {
      title: "Paper, Clothes & More",
      category: "normal",
      sub: "Books, Plastic & Glass",
      image: "/rates/newspaper.png",
      tag: "Up to ₹15/kg",
    },
    {
      title: "Metals",
      category: "metals",
      sub: "Copper, Iron & Steel",
      image: "/rates/copper.svg",
      tag: "Up to ₹505/kg",
    },
  ];

  const simpleSteps = [
    {
      num: "01",
      title: "Book Pickup",
      shortLine: "Select items & date",
      image: "/illustrations/pickup-van-3d.png",
      alt: "Step 1: Realistic 3D electric scrap pickup mini-truck",
    },
    {
      num: "02",
      title: "Doorstep Weigh",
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
    { name: "Split AC", rate: "Up to ₹7,500", image: "/rates/split_ac.png" },
    { name: "Window AC", rate: "Up to ₹6,500", image: "/rates/window_ac.png" },
    { name: "Side-by-Side Fridge", rate: "₹3,000", image: "/rates/fridge_sidebyside.png" },
    { name: "Double Door Fridge", rate: "₹1,600", image: "/rates/fridge_double.png" },
    { name: "Front Load Washer", rate: "₹1,700", image: "/rates/washing_front.png" },
    { name: "Microwave Oven", rate: "₹500", image: "/rates/microwave.png" },
    { name: "Laptop / CPU", rate: "₹700", image: "/rates/laptop.png" },
    { name: "Inverter Battery", rate: "₹81 / kg", image: "/rates/battery_inverter.png" },
  ];

  return (
    <main id="main-content" className="bg-white font-sans text-gray-900">
      {/* ═══════ 1. SIMPLE, VISUAL-FIRST HERO (NO RATE CARD HERE) ═══════ */}
      <section className="border-b border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-18 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Short, Clear, Everyday Language + Big Actions */}
            <div className="lg:col-span-6">
              <ScrollReveal>
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-green-700 mb-4">
                  <span className="w-2 h-2 rounded-full bg-brand-green-600" aria-hidden="true" />
                  <span>Delhi NCR • Rethink • Recover • Regenerate</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold text-gray-900 leading-[1.06] tracking-[-0.025em] font-display">
                  Sell Old Appliances &amp; Scrap{" "}
                  <span className="text-brand-green-700 block sm:inline">From Home.</span>
                </h1>

                <p className="text-base sm:text-lg text-gray-600 mt-4 max-w-lg leading-relaxed">
                  AC, Fridge, Washing Machine, Microwave, E-Waste &amp; home scrap picked up free with instant UPI or cash payment.
                </p>

                {/* Primary User Actions */}
                <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                  <Link
                    to="/book"
                    className="group inline-flex items-center justify-center gap-2.5 px-7 py-4 bg-brand-green-700 hover:bg-brand-green-800 text-white font-bold text-base rounded-xl shadow-sm transition-all"
                  >
                    <img src="/icons/schedule-pickup-3d.svg" alt="" aria-hidden="true" className="w-6 h-6 object-contain" />
                    <span>Book Free Pickup</span>
                    <ArrowRight size={17} className="group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                  </Link>

                  <a
                    href="tel:+919650466229"
                    className="inline-flex items-center justify-center gap-2 px-6 py-4 border border-gray-300 hover:border-gray-900 text-gray-900 font-bold text-sm rounded-xl transition-colors"
                  >
                    <Phone size={16} className="text-brand-green-700" aria-hidden="true" />
                    <span className="font-mono">+91 96504 66229</span>
                  </a>
                </div>

                {/* Simple Visual Trust Strip (Short words + icons) */}
                <div className="mt-9 pt-6 border-t border-gray-200 grid grid-cols-3 gap-3 text-center sm:text-left">
                  <div className="flex flex-col sm:flex-row items-center gap-2 text-xs sm:text-sm font-semibold text-gray-700">
                    <Scale size={16} className="text-brand-green-700 shrink-0" aria-hidden="true" />
                    <span>Digital Scale</span>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center gap-2 text-xs sm:text-sm font-semibold text-gray-700">
                    <Banknote size={16} className="text-brand-green-700 shrink-0" aria-hidden="true" />
                    <span>Instant Pay</span>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center gap-2 text-xs sm:text-sm font-semibold text-gray-700">
                    <Clock size={16} className="text-brand-green-700 shrink-0" aria-hidden="true" />
                    <span>8:30 AM – 7:30 PM</span>
                  </div>
                </div>
              </ScrollReveal>
            </div>

            {/* Right: Animated Visual Story Reel (No Rate Card Clutter) */}
            <div className="lg:col-span-6">
              <ScrollReveal delay={100} variant="mask">
                <HeroExplainerReel />
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* Commercial scrap pickup banner */}
      <div className="px-4 sm:px-6 lg:px-8 py-8 bg-white">
        <ScrollReveal className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 p-6 sm:p-8 rounded-2xl border border-brand-green-200 bg-brand-green-50">
            <div className="flex items-start gap-4">
              <span className="w-12 h-12 shrink-0 rounded-xl bg-brand-green-700 text-white flex items-center justify-center">
                <Building2 size={24} aria-hidden="true" />
              </span>
              <div>
                <p className="text-[11px] font-mono font-extrabold uppercase tracking-[0.14em] text-brand-green-700">
                  For Industries & Businesses
                </p>
                <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 font-display mt-1">
                  Commercial Scrap Pickup
                </h2>
                <p className="text-sm text-gray-600 mt-1.5">
                  Reliable bulk scrap collection for factories, offices, warehouses, and commercial spaces.
                </p>
              </div>
            </div>
            <Link
              to="/book"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-brand-green-700 text-white text-sm font-bold hover:bg-brand-green-800 transition-colors shrink-0"
            >
              Schedule Commercial Pickup
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </ScrollReveal>
      </div>

      {/* ═══════ 3. PICTURE-FIRST: WHAT YOU CAN SELL ═══════ */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto">
          <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 font-display tracking-tight">
                What We Pick Up
              </h2>
              <p className="text-gray-600 text-sm sm:text-base mt-1.5">
                Tap a category to see its rates
              </p>
            </div>
            <Link
              to="/rates"
              className="group inline-flex items-center gap-2 text-sm font-bold text-brand-green-700 hover:text-brand-green-800"
            >
              <span>View Full Rate List</span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" aria-hidden="true" />
            </Link>
          </ScrollReveal>

          <div className="flex flex-wrap justify-center gap-4">
            {collectVisualCategories.map((cat, idx) => (
              <ScrollReveal key={cat.title} delay={idx * 50} className="w-[calc(50%-0.5rem)] sm:w-[calc(25%-0.75rem)] lg:flex-1 lg:min-w-0">
                <TiltCard maxTilt={5}>
                  <Link
                    to={`/rates?category=${cat.category}`}
                    className="group block h-full min-w-0 text-center rounded-[22px]"
                  >
                    <MintImage src={cat.image} alt={cat.title} />
                    <h3 className="font-bold text-sm text-gray-900">{cat.title}</h3>
                    <p className="text-[11px] text-gray-500 mt-0.5">{cat.sub}</p>
                    <span className="inline-block mt-2.5 text-[11px] font-mono font-bold text-brand-green-700 bg-brand-green-50 px-2.5 py-0.5 rounded-md">
                      {cat.tag}
                    </span>
                  </Link>
                </TiltCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ 4. VISUAL 1 · 2 · 3 STORYBOARD (ZERO PARAGRAPHS) ═══════ */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 border-b border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto">
          <ScrollReveal className="text-center max-w-xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 font-display tracking-tight">
              3 Easy Steps
            </h2>
            <p className="text-gray-600 text-sm sm:text-base mt-2">
              Simple doorstep pickup from booking to instant payment
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {simpleSteps.map((step, idx) => (
              <ScrollReveal key={step.num} delay={idx * 80}>
                <TiltCard
                  maxTilt={4}
                  className="h-full flex flex-col items-center text-center group"
                >
                  <span className="text-xs font-mono font-extrabold text-brand-green-700 bg-white border border-brand-green-200 px-3 py-1 rounded-full mb-5">
                    STEP {step.num}
                  </span>
                  <MintImage src={step.image} alt={step.alt} large />
                  <h3 className="text-xl font-extrabold text-gray-900 font-display">{step.title}</h3>
                  <p className="text-sm text-gray-600 mt-1.5">{step.shortLine}</p>
                </TiltCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ 5. INTERACTIVE VISUAL STREAM & APPLIANCE MOSAIC ═══════ */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-gray-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Interactive 3D Visual Stage */}
          <div className="lg:col-span-5">
            <Interactive3DStage activeIndex={activeStreamIdx} onSelectIndex={setActiveStreamIdx} />
          </div>

          {/* Picture Grid for Old Home Appliances */}
          <div className="lg:col-span-7 bg-white border border-gray-200 rounded-2xl p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 font-display">
                  Old Appliances &amp; E-Waste
                </h2>
                <p className="text-sm text-gray-600 mt-1">Safe home removal &amp; best value</p>
              </div>
              <Link
                to="/book"
                className="group inline-flex items-center justify-center gap-2 px-5 py-3 bg-brand-green-700 hover:bg-brand-green-800 text-white font-bold text-xs sm:text-sm rounded-xl transition-all shrink-0"
              >
                <span>Schedule Pickup</span>
                <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              {applianceShowcase.map((item) => (
                <Link
                  key={item.name}
                  to="/rates"
                  className="flex min-w-0 flex-col items-center rounded-[22px] text-center group"
                >
                  <MintImage src={item.image} alt={item.name} />
                  <span className="text-xs font-bold text-gray-900 leading-tight">{item.name}</span>
                  <span className="text-[11px] font-mono font-bold text-brand-green-700 mt-0.5">{item.rate}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════ 6. CLEAN VISUAL SUPPORT & CIRCULAR PROMISE ═══════ */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-4 flex justify-center">
            <TiltCard className="bg-gray-50 border border-gray-200 rounded-2xl p-6 w-full max-w-xs flex flex-col items-center text-center">
              <img
                src="/illustrations/pickup-van-3d.png"
                alt="Doorstep pickup van illustration"
                loading="lazy"
                className="w-52 h-32 object-contain mb-2"
              />
              <span className="text-[11px] font-mono uppercase tracking-widest text-brand-green-700 font-bold">
                Rethink • Recover • Regenerate
              </span>
            </TiltCard>
          </div>

          <div className="lg:col-span-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 font-display">
              Need Help or Quick Pickup?
            </h2>
            <p className="text-gray-600 text-sm sm:text-base mt-1.5 mb-6">
              Call or message our Delhi NCR team directly (8:30 AM – 7:30 PM).
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div className="border border-gray-200 rounded-xl p-4 flex items-start gap-3">
                <MapPin size={18} className="text-brand-green-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-500 block">Office Address</span>
                  <p className="text-sm font-semibold text-gray-900 mt-0.5">
                    B-4, Hari Nagar Part-2, Badarpur, South Delhi - 110044
                  </p>
                </div>
              </div>
              <div className="border border-gray-200 rounded-xl p-4 flex items-start gap-3">
                <Phone size={18} className="text-brand-green-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-500 block">Support Helpline</span>
                  <a href="tel:+919650466229" className="text-base font-bold font-mono text-brand-green-700 hover:underline">
                    +91 96504 66229
                  </a>
                  <p className="text-xs text-gray-500 mt-0.5">info@wastedge.in</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href="https://wa.me/919650466229"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-brand-green-700 hover:bg-brand-green-800 text-white font-bold text-sm rounded-xl transition-colors"
              >
                <MessageCircle size={16} aria-hidden="true" />
                <span>WhatsApp Pickup</span>
              </a>
              <Link
                to="/book"
                className="inline-flex items-center gap-2 px-6 py-3 border border-gray-300 hover:border-gray-900 text-gray-900 font-bold text-sm rounded-xl transition-colors"
              >
                <span>Book Online</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
