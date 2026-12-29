import { useRates } from "../../RateProvider";
import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  TrendingUp,
  Minus,
  ArrowRight,
  Info,
  PackageOpen,
  Anvil,
  Refrigerator,
  Microwave,
  Cpu,
  Truck,
  X,
} from "lucide-react";
import { usePageMeta } from "../../hooks/usePageMeta";
import { ScrollReveal } from "../motion/ScrollReveal";
import { TiltCard } from "../motion/TiltCard";

const RATE_CATEGORIES = [
  { id: "appliances_large", label: "Large Appliances", icon: Refrigerator },
  { id: "it_ewaste", label: "Laptops & E-Waste", icon: Cpu },
  { id: "appliances_small", label: "Small Appliances", icon: Microwave },
  { id: "normal", label: "Paper, Clothes & More", icon: PackageOpen },
  { id: "metals", label: "Metals", icon: Anvil },
  { id: "vehicles", label: "Vehicle Scrap", icon: Truck },
];

export function RatesPage() {
  const { items: ALL_RATES } = useRates();
  usePageMeta(
    "Live Scrap Rates | Wastedge Global Solutions Private Limited",
    "Check transparent scrap and old appliance buyback prices for paper, plastic, metals, ACs, fridges, washing machines, e-waste, and vehicles in Delhi NCR.",
    "/rates"
  );

  const [params, setParams] = useSearchParams();
  const activeCat = RATE_CATEGORIES.find(cat => cat.id === params.get("category"))?.id ?? "all";
  function setActiveCat(id: string) {
    const next = new URLSearchParams(params);
    if (id === "all") next.delete("category");
    else next.set("category", id);
    setParams(next, { replace: true, preventScrollReset: true });
  }
  const [searchQuery, setSearchQuery] = useState("");

  const displayRates = ALL_RATES.filter((r) => {
    const matchSearch = !searchQuery || r.name.toLowerCase().includes(searchQuery.toLowerCase());
    if (searchQuery) return matchSearch;
    return activeCat === "all" || r.category === activeCat;
  });

  return (
    <main id="main-content" className="bg-white min-h-screen font-sans text-gray-900">
      {/* Editorial Header & Search */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 border-b border-gray-200 bg-eco-grid">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-end animate-fade-in-up">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-green-700 mb-3">
              Transparent Rate Index • Delhi NCR
            </p>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 font-display tracking-[-0.03em] leading-[1.06]">
              Live Scrap <span className="text-brand-green-700">Rate Card</span>
            </h1>
            <p className="text-gray-600 mt-3 text-base sm:text-lg max-w-xl">
              Indicative doorstep buyback pricing across 45+ recyclable materials, metals, electronics, and household appliances.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="relative">
              <label htmlFor="rate-search" className="sr-only">
                Search scrap items
              </label>
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="rate-search"
                type="text"
                className="w-full pl-11 pr-10 py-3.5 bg-white border border-gray-300 rounded-xl text-gray-900 placeholder-gray-400 shadow-xs text-sm font-medium focus:border-brand-green-600"
                placeholder="Search newspaper, Split AC, laptop, copper..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700 cursor-pointer"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Category Filter Tabs */}
        {!searchQuery && (
          <div
            className="flex flex-wrap gap-2 mb-10 pb-3 border-b border-gray-200"
            role="tablist"
            aria-label="Scrap categories"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCat === "all"}
              onClick={() => setActiveCat("all")}
              className={`whitespace-nowrap px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeCat === "all"
                  ? "bg-gray-900 text-white shadow-xs"
                  : "bg-white border border-gray-200 text-gray-600 hover:border-gray-400 hover:text-gray-900"
              }`}
            >
              All ({ALL_RATES.length})
            </button>
            {RATE_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isSelected = activeCat === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCat(cat.id)}
                  className={`whitespace-nowrap pl-2 pr-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2.5 cursor-pointer ${
                    isSelected
                      ? "bg-brand-green-700 text-white shadow-sm"
                      : "bg-white border border-gray-200 text-gray-600 hover:border-brand-green-300 hover:text-gray-900"
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                      isSelected ? "bg-white/15" : "bg-brand-green-50 text-brand-green-700"
                    }`}
                  >
                    <Icon size={15} strokeWidth={2} aria-hidden="true" />
                  </span>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Section Heading */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 font-display tracking-tight">
            {searchQuery
              ? `Results for "${searchQuery}"`
              : activeCat === "all"
                ? "All Current Rates"
                : RATE_CATEGORIES.find((c) => c.id === activeCat)?.label}
            <span className="text-gray-500 font-mono font-medium ml-2.5 text-sm">({displayRates.length} items)</span>
          </h2>
          <div className="hidden sm:flex items-center gap-5 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
            <span className="flex items-center gap-1.5">
              <TrendingUp size={14} className="text-brand-green-700" aria-hidden="true" /> Market Updated
            </span>
            <span className="flex items-center gap-1.5">
              <Minus size={14} className="text-gray-400" aria-hidden="true" /> Zero Pickup Fee
            </span>
          </div>
        </div>

        {/* Rates Grid */}
        {displayRates.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {displayRates.map((item, idx) => (
              <ScrollReveal key={item.id} delay={Math.min(idx % 10, 5) * 35}>
                <TiltCard
                  maxTilt={4}
                  className="h-full bg-[#faf8f7] rounded-[20px] hover:shadow-md transition-shadow relative group overflow-hidden flex flex-col"
                >
                  {item.popular && (
                    <div className="absolute top-2 right-2.5 z-10 text-[9px] font-mono font-bold text-brand-green-700 bg-brand-green-50 border border-brand-green-200 px-2 py-0.5 rounded-md tracking-wider uppercase">
                      Popular
                    </div>
                  )}

                  <div className="px-3.5 pt-7 pb-4 flex flex-col items-center text-center flex-1 justify-between">
                    <h3 className="font-bold text-sm text-gray-900 leading-snug min-h-[2.5rem] flex items-center justify-center">
                      {item.name}
                    </h3>
                    <div className="mt-2 size-24 flex items-center justify-center">
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        className="w-full h-full object-contain mix-blend-multiply group-hover:scale-108 transition-transform duration-300"
                      />
                    </div>
                  </div>

                  {item.note && (
                    <div className="flex items-start justify-center gap-1.5 text-[11px] text-gray-600 px-3 pb-3">
                      <Info size={13} className="shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{item.note}</span>
                    </div>
                  )}
                  <div className="bg-[#efedea] py-3.5 px-3 flex items-baseline justify-center gap-1.5">
                    <span className="text-xl font-extrabold text-gray-950">
                      ₹{item.rate.toLocaleString("en-IN")}
                    </span>
                    <span className="text-slate-600 text-sm">/{item.unit}</span>
                  </div>
                </TiltCard>
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-gray-50 border border-gray-200 rounded-2xl">
            <Search size={32} className="mx-auto text-gray-400 mb-3" aria-hidden="true" />
            <h3 className="text-lg font-bold text-gray-900 mb-1">No matching items found</h3>
            <p className="text-gray-600 text-sm max-w-md mx-auto">
              Try a different keyword such as Newspaper, Split AC, Copper, or Laptop.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveCat("all");
              }}
              className="mt-5 px-6 py-2.5 bg-white border border-gray-300 text-gray-900 font-bold text-sm rounded-xl hover:border-brand-green-600 transition-colors cursor-pointer"
            >
              Show All Items
            </button>
          </div>
        )}

        {/* Bottom CTA */}
        <ScrollReveal className="mt-14">
          <div className="bg-gray-950 text-white rounded-2xl p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-gray-800">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-green-400 mb-2">
                Doorstep Valuation
              </p>
              <h3 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight mb-1.5">
                Ready to schedule your pickup?
              </h3>
              <p className="text-gray-300 max-w-lg text-sm leading-relaxed">
                Rates reflect current Delhi NCR benchmarks. Book a time slot to lock in doorstep weighing and instant UPI settlement.
              </p>
            </div>
            <Link
              to="/book"
              className="group shrink-0 inline-flex items-center justify-center gap-2.5 px-7 py-4 bg-brand-green-600 hover:bg-brand-green-500 text-white font-bold text-sm rounded-xl transition-all"
            >
              <img src="/icons/schedule-pickup-3d.svg" alt="" aria-hidden="true" className="w-5 h-5 object-contain" />
              <span>Schedule a Pickup</span>
              <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </ScrollReveal>
      </section>
    </main>
  );
}
