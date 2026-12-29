import React from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Scale, Globe, Zap, ArrowRight, MapPin, Clock, CheckCircle2 } from "lucide-react";
import { usePageMeta } from "../../hooks/usePageMeta";
import { ScrollReveal } from "../motion/ScrollReveal";
import { TiltCard } from "../motion/TiltCard";

export function AboutPage() {
  usePageMeta(
    "About Us | Wastedge Global Solutions Private Limited",
    "Learn about Wastedge Global Solutions Private Limited — doorstep scrap collection, digital weighing, and responsible recycling across Delhi NCR.",
    "/about"
  );

  const pillars = [
    { value: "Delhi NCR", label: "Service Region", icon: MapPin },
    { value: "45+", label: "Rated Items", icon: Scale },
    { value: "8:30–7:30", label: "Daily Support", icon: Clock },
    { value: "Instant", label: "UPI / Cash Payout", icon: CheckCircle2 },
  ];

  const categories = [
    { image: "/rates/split_ac.png", label: "ACs, Fridges & Washers", desc: "Split & Window ACs, fridges, washing machines, microwaves" },
    { image: "/rates/laptop.png", label: "Laptops & E-Waste", desc: "Laptops, desktop CPUs, monitors, TVs, printers, batteries" },
    { image: "/rates/copper.svg", label: "Metals & Alloys", desc: "Copper, brass, aluminium, iron, steel" },
    { image: "/rates/newspaper.png", label: "Paper & Cardboard", desc: "Newspapers, books, office sheets, cartons" },
  ];

  const coreValues = [
    {
      icon: Globe,
      title: "Environmental Responsibility",
      desc: "Channeling recyclable scrap and obsolete electronics away from landfills into responsible recovery streams.",
    },
    {
      icon: ShieldCheck,
      title: "Trust & Verification",
      desc: "Verified pickup staff, transparent rate cards, and clear on-site weighment before settlement.",
    },
    {
      icon: Scale,
      title: "Fair Digital Weighing",
      desc: "Calibrated digital scales at your doorstep so every kilogram and unit is measured accurately.",
    },
    {
      icon: Zap,
      title: "Fast Doorstep Service",
      desc: "Simple online scheduling and instant UPI or cash payment before our crew departs.",
    },
  ];

  return (
    <main id="main-content" className="bg-white min-h-screen font-sans text-gray-900">
      {/* Editorial Hero */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-gray-200 bg-eco-grid">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 animate-fade-in-up">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-green-700 mb-4">
              Rethink • Recover • Regenerate
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 font-display tracking-[-0.03em] leading-[1.06]">
              Doorstep recycling engineered for{" "}
              <span className="text-brand-green-700">transparency.</span>
            </h1>
            <p className="text-gray-600 mt-5 text-base sm:text-lg leading-relaxed max-w-2xl">
              Wastedge Global Solutions Private Limited serves households and commercial sites across South Delhi &amp; Delhi NCR with published pricing, digital weighing, and immediate on-site settlement.
            </p>
          </div>

          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <TiltCard maxTilt={5} className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
                <div className="flex items-center gap-3">
                  <img
                    src="/logo-icon.png"
                    alt="Wastedge Global Solutions Private Limited Logo"
                    className="w-9 h-9 object-contain"
                  />
                  <div>
                    <p className="text-xs font-extrabold tracking-tight text-gray-900 uppercase">Wastedge Global Solutions</p>
                    <p className="text-[11px] font-mono text-gray-500">Private Limited • Delhi NCR</p>
                  </div>
                </div>
                <span className="text-[11px] font-mono font-bold text-brand-green-700">EST. SERVICE</span>
              </div>
              <img
                src="/illustrations/service-circular-3d.svg"
                alt="Circular economy recycling flow illustration"
                className="w-full h-48 object-contain"
              />
            </TiltCard>
          </div>
        </div>
      </section>

      {/* Architectural Operational Pillars */}
      <section className="border-b border-gray-200 bg-gray-50/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-gray-200">
          {pillars.map((item, idx) => {
            const Icon = item.icon;
            return (
              <ScrollReveal key={item.label} delay={idx * 70} className="p-6 sm:p-8 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[11px] font-mono font-bold text-gray-400">0{idx + 1}</span>
                  <Icon size={17} className="text-brand-green-700" aria-hidden="true" />
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold font-mono text-gray-900 tracking-tight">{item.value}</div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 mt-1">{item.label}</div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* Who We Are + Material Streams */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <ScrollReveal className="lg:col-span-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-green-700 mb-3">
              Who We Are
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 font-display tracking-tight leading-tight">
              Circular recovery built on clarity and fair weight.
            </h2>
            <div className="mt-6 space-y-4 text-gray-600 text-base leading-relaxed">
              <p>
                <strong className="text-gray-900">Wastedge Global Solutions Private Limited</strong> connects households and businesses directly with trained collection crews for hassle-free scrap and appliance pickup.
              </p>
              <p>
                From daily newspapers, cardboard, and metals to air conditioners, refrigerators, washing machines, and IT e-waste, we ensure transparent weighing and prompt payment at your doorstep.
              </p>
              <div className="text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-xl p-4 mt-4">
                <strong className="text-gray-900 block mb-1">Registered Office</strong>
                B-4, Hari Nagar Part-2, Badarpur, South Delhi - 110044
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/book"
                className="group inline-flex items-center gap-2.5 px-6 py-3.5 bg-brand-green-700 hover:bg-brand-green-800 text-white font-bold text-sm rounded-xl shadow-sm transition-all"
              >
                <img src="/icons/schedule-pickup-3d.svg" alt="" aria-hidden="true" className="w-5 h-5 object-contain" />
                <span>Schedule a Pickup</span>
                <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/rates"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-white border border-gray-300 hover:border-brand-green-600 text-gray-900 font-bold text-sm rounded-xl transition-all"
              >
                <span>View Scrap Rates</span>
              </Link>
            </div>
          </ScrollReveal>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {categories.map((item, idx) => (
              <ScrollReveal key={item.label} delay={idx * 80}>
                <TiltCard
                  maxTilt={5}
                  className="h-full p-6 rounded-2xl bg-white border border-gray-200 hover:border-brand-green-500/60 hover:shadow-md transition-all group"
                >
                  <div className="flex items-start justify-between mb-5">
                    <div className="w-16 h-16 rounded-xl bg-gray-50 border border-gray-200/80 p-2 flex items-center justify-center overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.label}
                        loading="lazy"
                        className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
                      />
                    </div>
                    <span className="text-[11px] font-mono text-gray-400">0{idx + 1}</span>
                  </div>
                  <h3 className="text-base font-bold text-gray-900">{item.label}</h3>
                  <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">{item.desc}</p>
                </TiltCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-gray-50 border-t border-gray-200">
        <div className="max-w-7xl mx-auto">
          <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12 border-b border-gray-200 pb-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-green-700 mb-2">
                Operating Standards
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 font-display tracking-tight">
                Core <span className="text-brand-green-700">Principles</span>
              </h2>
            </div>
            <p className="text-gray-600 text-sm max-w-md">
              The principles guiding every pickup, digital weight verification, and material recovery workflow.
            </p>
          </ScrollReveal>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {coreValues.map((val, idx) => {
              const Icon = val.icon;
              return (
                <ScrollReveal key={val.title} delay={idx * 70}>
                  <div className="h-full p-7 bg-white border border-gray-200 rounded-2xl hover:border-brand-green-500/60 hover:shadow-md transition-all group">
                    <div className="w-11 h-11 rounded-xl bg-brand-green-50 border border-brand-green-200 flex items-center justify-center text-brand-green-700 mb-5 group-hover:bg-brand-green-700 group-hover:text-white transition-colors">
                      <Icon size={20} aria-hidden="true" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">{val.title}</h3>
                    <p className="text-sm text-gray-600 leading-relaxed">{val.desc}</p>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
