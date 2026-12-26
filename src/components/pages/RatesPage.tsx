import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  TrendingUp,
  Minus,
  ArrowRight,
  Info,
  PackageOpen,
  Refrigerator,
  Microwave,
  Cpu,
  Truck,
  X,
} from "lucide-react";
import { usePageMeta } from "../../hooks/usePageMeta";
import { ScrollReveal } from "../motion/ScrollReveal";
import { TiltCard } from "../motion/TiltCard";

interface RateItem {
  id: string;
  name: string;
  rate: number;
  unit: "kg" | "unit";
  category: string;
  note?: string;
  popular?: boolean;
  image: string;
}

const RATE_CATEGORIES = [
  { id: "appliances_large", label: "AC, Fridge & Washers", icon: Refrigerator },
  { id: "it_ewaste", label: "Laptops & E-Waste", icon: Cpu },
  { id: "appliances_small", label: "Small Appliances", icon: Microwave },
  { id: "normal", label: "Paper & Metals", icon: PackageOpen },
  { id: "vehicles", label: "Vehicle Scrap", icon: Truck },
];

const ALL_RATES: RateItem[] = [
  // 1. Large Appliances (AC, Fridge, Washing Machine, Microwave FIRST)
  { id: "split_ac_1_5ton", name: "Split AC (1.5 Ton)", rate: 6500, unit: "unit", category: "appliances_large", popular: true, image: "/rates/split_ac.png" },
  { id: "split_ac_2ton", name: "Split AC (2 Ton)", rate: 7500, unit: "unit", category: "appliances_large", popular: true, image: "/rates/split_ac.png" },
  { id: "split_ac_1ton", name: "Split AC (1 Ton)", rate: 5500, unit: "unit", category: "appliances_large", image: "/rates/split_ac.png" },
  { id: "window_ac_1_5ton", name: "Window AC (1.5 Ton)", rate: 5500, unit: "unit", category: "appliances_large", popular: true, image: "/rates/window_ac.png" },
  { id: "window_ac_2ton", name: "Window AC (2 Ton)", rate: 6500, unit: "unit", category: "appliances_large", image: "/rates/window_ac.png" },
  { id: "window_ac_1ton", name: "Window AC (1 Ton)", rate: 4500, unit: "unit", category: "appliances_large", image: "/rates/window_ac.png" },
  { id: "fridge_sidebyside", name: "Side by Side Fridge", rate: 3000, unit: "unit", category: "appliances_large", popular: true, image: "/rates/fridge_sidebyside.png" },
  { id: "fridge_double", name: "Double Door Fridge", rate: 1600, unit: "unit", category: "appliances_large", popular: true, image: "/rates/fridge_double.png" },
  { id: "fridge_single", name: "Single Door Fridge", rate: 1100, unit: "unit", category: "appliances_large", image: "/rates/fridge_single.png" },
  { id: "washing_front", name: "Fully Automatic Washing Machine (Front Load)", rate: 1700, unit: "unit", category: "appliances_large", popular: true, image: "/rates/washing_front.png" },
  { id: "washing_top", name: "Fully Automatic Washing Machine (Top Load)", rate: 1100, unit: "unit", category: "appliances_large", image: "/rates/washing_top.png" },
  { id: "washing_semi", name: "Semi Automatic Washing Machine", rate: 900, unit: "unit", category: "appliances_large", image: "/rates/washing_semi.png" },
  { id: "microwave", name: "Microwave Oven", rate: 500, unit: "unit", category: "appliances_large", popular: true, image: "/rates/microwave.png" },

  // 2. IT & E-Waste
  { id: "laptop", name: "Laptop", rate: 700, unit: "unit", category: "it_ewaste", popular: true, image: "/rates/laptop.png" },
  { id: "computer_cpu", name: "Computer CPU", rate: 700, unit: "unit", category: "it_ewaste", popular: true, image: "/rates/computer_cpu.svg" },
  { id: "printer", name: "Printer/Scanner/LCD TV/LED TV", rate: 20, unit: "kg", category: "it_ewaste", image: "/rates/printer.png" },
  { id: "crt_tv", name: "CRT TV", rate: 200, unit: "unit", category: "it_ewaste", image: "/rates/crt_tv.png" },
  { id: "crt_monitor", name: "CRT Monitor", rate: 150, unit: "unit", category: "it_ewaste", image: "/rates/crt_monitor.png" },
  { id: "tablet", name: "Tablet", rate: 40, unit: "unit", category: "it_ewaste", image: "/rates/tablet.png" },

  // 3. Small Appliances & Batteries
  { id: "battery_inverter", name: "Battery (Used with Inverters)", rate: 81, unit: "kg", category: "appliances_small", popular: true, image: "/rates/battery_inverter.png" },
  { id: "stabiliser", name: "Metal Appliances Heavy (Stabiliser/Inverter)", rate: 40, unit: "kg", category: "appliances_small", image: "/rates/stabiliser.png" },
  { id: "ups", name: "UPS", rate: 180, unit: "unit", category: "appliances_small", image: "/rates/ups.png" },
  { id: "ceiling_fan", name: "Ceiling Fan", rate: 100, unit: "unit", category: "appliances_small", image: "/rates/ceiling_fan.png" },
  { id: "motor_fan", name: "Metal Appliances Medium (Motor)", rate: 35, unit: "kg", category: "appliances_small", image: "/rates/motor_fan.svg" },
  { id: "metal_light", name: "Metal Appliances Light (DVD/VCR/Iron/Chimney)", rate: 20, unit: "kg", category: "appliances_small", image: "/rates/metal_light.png" },
  { id: "iron_cooler", name: "Iron Cooler with Motor", rate: 24, unit: "kg", category: "appliances_small", image: "/rates/iron_cooler.png" },
  { id: "plastic_appliances", name: "Plastic Appliances (Cooler/Mixer/Induction)", rate: 15, unit: "kg", category: "appliances_small", image: "/rates/plastic_appliances.png" },
  { id: "geyser", name: "Geyser", rate: 20, unit: "kg", category: "appliances_small", image: "/rates/geyser.png" },
  { id: "gym", name: "Gym Equipment", rate: 20, unit: "kg", category: "appliances_small", image: "/rates/gym.png" },

  // 4. Normal Recyclables
  { id: "newspaper", name: "Newspaper", rate: 15, unit: "kg", category: "normal", image: "/rates/newspaper.png" },
  { id: "office_paper", name: "Office Paper (A3/A4)", rate: 14, unit: "kg", category: "normal", image: "/rates/office_paper.png" },
  { id: "books", name: "Books", rate: 12, unit: "kg", category: "normal", image: "/rates/books.svg" },
  { id: "cardboard", name: "Cardboard", rate: 8, unit: "kg", category: "normal", image: "/rates/cardboard.png" },
  { id: "plastic", name: "Plastic", rate: 8, unit: "kg", category: "normal", image: "/rates/plastic.svg" },
  { id: "copper", name: "Copper", rate: 505, unit: "kg", category: "normal", image: "/rates/copper.svg" },
  { id: "brass", name: "Brass", rate: 325, unit: "kg", category: "normal", image: "/rates/brass.png" },
  { id: "aluminium", name: "Aluminium", rate: 112, unit: "kg", category: "normal", image: "/rates/aluminium.svg" },
  { id: "aluminium_can", name: "Aluminium Can", rate: 40, unit: "kg", category: "normal", image: "/rates/aluminium_can.svg" },
  { id: "steel", name: "Steel", rate: 42, unit: "kg", category: "normal", image: "/rates/steel.svg" },
  { id: "iron", name: "Iron", rate: 25, unit: "kg", category: "normal", image: "/rates/iron.svg" },
  { id: "glass", name: "Glass", rate: 2, unit: "kg", category: "normal", note: "Picked only with other items", image: "/rates/glass.svg" },
  { id: "clothes", name: "Clothes", rate: 5, unit: "kg", category: "normal", note: "Picked only with other items", image: "/rates/clothes.svg" },

  // 5. Vehicles
  { id: "scooty", name: "Scooty / Scooter", rate: 1800, unit: "unit", category: "vehicles", image: "/rates/scooty.png" },
  { id: "bike", name: "Bike", rate: 2500, unit: "unit", category: "vehicles", image: "/rates/bike.svg" },
  { id: "car", name: "Car", rate: 20000, unit: "unit", category: "vehicles", image: "/rates/car.svg" },
];

export function RatesPage() {
  usePageMeta(
    "Live Scrap Rates | Wastedge Global Solutions PVT. LTD.",
    "Check transparent scrap and old appliance buyback prices for paper, plastic, metals, ACs, fridges, washing machines, e-waste, and vehicles in Delhi NCR.",
    "/rates"
  );

  const [activeCat, setActiveCat] = useState("all");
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
                  className="h-full bg-white border border-gray-200 rounded-2xl hover:border-brand-green-500/60 hover:shadow-md transition-all relative group overflow-hidden flex flex-col justify-between"
                >
                  {item.popular && (
                    <div className="absolute top-2 right-2.5 z-10 text-[9px] font-mono font-bold text-brand-green-700 bg-brand-green-50 border border-brand-green-200 px-2 py-0.5 rounded-md tracking-wider uppercase">
                      Popular
                    </div>
                  )}

                  <div className="px-3.5 pt-9 pb-4 flex flex-col items-center text-center flex-1 justify-between">
                    <h3 className="font-bold text-sm text-gray-900 leading-snug min-h-[2.5rem] flex items-center justify-center">
                      {item.name}
                    </h3>
                    <div className="my-3 w-28 h-28 flex items-center justify-center">
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        className="w-full h-full object-contain group-hover:scale-108 transition-transform duration-300"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="bg-gray-50/90 border-t border-gray-200/80 py-2.5 px-3 flex items-baseline justify-between">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400">Rate</span>
                      <div className="flex items-baseline gap-1">
                        <span className="text-lg font-extrabold text-brand-green-700 font-mono leading-none">
                          ₹{item.rate.toLocaleString("en-IN")}
                        </span>
                        <span className="text-gray-500 text-xs font-semibold">/{item.unit}</span>
                      </div>
                    </div>

                    {item.note && (
                      <div className="flex items-start gap-1.5 text-[11px] text-amber-800 bg-amber-50 px-3 py-2 border-t border-amber-200/80">
                        <Info size={13} className="shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
                        <span>{item.note}</span>
                      </div>
                    )}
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
