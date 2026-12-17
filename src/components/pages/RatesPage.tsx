import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Search, TrendingUp, Minus, ArrowRight, Info } from "lucide-react";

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
  { id: "normal", label: "Normal Recyclables", emoji: "♻️" },
  { id: "appliances_large", label: "Large Appliances", emoji: "🏠" },
  { id: "appliances_small", label: "Small Appliances", emoji: "⚡" },
  { id: "it_ewaste", label: "IT & E-Waste", emoji: "💻" },
  { id: "vehicles", label: "Vehicle Scrap", emoji: "🚗" },
];

const ALL_RATES: RateItem[] = [
  // Normal Recyclables
  { id: "newspaper", name: "Newspaper", rate: 15, unit: "kg", category: "normal", popular: true, image: "/rates/newspaper.png" },
  { id: "office_paper", name: "Office Paper (A3/A4)", rate: 14, unit: "kg", category: "normal", popular: true, image: "/rates/office_paper.png" },
  { id: "books", name: "Books", rate: 12, unit: "kg", category: "normal", popular: true, image: "/rates/books.png" },
  { id: "cardboard", name: "Cardboard", rate: 8, unit: "kg", category: "normal", image: "/rates/cardboard.png" },
  { id: "plastic", name: "Plastic", rate: 8, unit: "kg", category: "normal", popular: true, image: "/rates/plastic.png" },
  { id: "iron", name: "Iron", rate: 25, unit: "kg", category: "normal", image: "/rates/iron.png" },
  { id: "steel", name: "Steel", rate: 42, unit: "kg", category: "normal", image: "/rates/steel.png" },
  { id: "aluminium_can", name: "Aluminium Can", rate: 40, unit: "kg", category: "normal", image: "/rates/aluminium_can.png" },
  { id: "aluminium", name: "Aluminium", rate: 112, unit: "kg", category: "normal", image: "/rates/aluminium.png" },
  { id: "brass", name: "Brass", rate: 325, unit: "kg", category: "normal", image: "/rates/brass.png" },
  { id: "copper", name: "Copper", rate: 505, unit: "kg", category: "normal", image: "/rates/copper.png" },
  { id: "glass", name: "Glass", rate: 2, unit: "kg", category: "normal", note: "Picked only with other items", image: "/rates/glass.png" },
  { id: "clothes", name: "Clothes", rate: 5, unit: "kg", category: "normal", note: "Picked only with other items", image: "/rates/clothes.png" },

  // Large Appliances
  { id: "window_ac_1ton", name: "Window AC (1 Ton)", rate: 4500, unit: "unit", category: "appliances_large", image: "/rates/window_ac.png" },
  { id: "window_ac_1_5ton", name: "Window AC (1.5 Ton)", rate: 5500, unit: "unit", category: "appliances_large", image: "/rates/window_ac.png" },
  { id: "window_ac_2ton", name: "Window AC (2 Ton)", rate: 6500, unit: "unit", category: "appliances_large", image: "/rates/window_ac.png" },
  { id: "split_ac_1ton", name: "Split AC (1 Ton)", rate: 5500, unit: "unit", category: "appliances_large", image: "/rates/split_ac.png" },
  { id: "split_ac_1_5ton", name: "Split AC (1.5 Ton)", rate: 6500, unit: "unit", category: "appliances_large", popular: true, image: "/rates/split_ac.png" },
  { id: "split_ac_2ton", name: "Split AC (2 Ton)", rate: 7500, unit: "unit", category: "appliances_large", image: "/rates/split_ac.png" },
  { id: "fridge_sidebyside", name: "Side by Side Fridge", rate: 3000, unit: "unit", category: "appliances_large", image: "/rates/fridge_sidebyside.png" },
  { id: "fridge_double", name: "Double Door Fridge", rate: 1600, unit: "unit", category: "appliances_large", popular: true, image: "/rates/fridge_double.png" },
  { id: "fridge_single", name: "Single Door Fridge", rate: 1100, unit: "unit", category: "appliances_large", image: "/rates/fridge_single.png" },
  { id: "washing_front", name: "Fully Automatic Washing Machine (Front Load)", rate: 1700, unit: "unit", category: "appliances_large", image: "/rates/washing_front.png" },
  { id: "washing_top", name: "Fully Automatic Washing Machine (Top Load)", rate: 1100, unit: "unit", category: "appliances_large", image: "/rates/washing_top.png" },
  { id: "washing_semi", name: "Semi Automatic Washing Machine", rate: 900, unit: "unit", category: "appliances_large", image: "/rates/washing_semi.png" },
  { id: "microwave", name: "Microwave Oven", rate: 500, unit: "unit", category: "appliances_large", image: "/rates/microwave.png" },

  // Small Appliances
  { id: "ceiling_fan", name: "Ceiling Fan", rate: 100, unit: "unit", category: "appliances_small", image: "/rates/ceiling_fan.png" },
  { id: "motor_fan", name: "Metal Appliances Medium (Motor)", rate: 35, unit: "kg", category: "appliances_small", image: "/rates/motor_fan.svg" },
  { id: "metal_light", name: "Metal Appliances Light (DVD/VCR/Iron/Chimney)", rate: 20, unit: "kg", category: "appliances_small", image: "/rates/metal_light.png" },
  { id: "iron_cooler", name: "Iron Cooler with Motor", rate: 24, unit: "kg", category: "appliances_small", image: "/rates/iron_cooler.png" },
  { id: "plastic_appliances", name: "Plastic Appliances (Cooler/Mixer/Induction)", rate: 15, unit: "kg", category: "appliances_small", image: "/rates/plastic_appliances.png" },
  { id: "geyser", name: "Geyser", rate: 20, unit: "kg", category: "appliances_small", image: "/rates/geyser.png" },
  { id: "stabiliser", name: "Metal Appliances Heavy (Stabiliser/Inverter)", rate: 40, unit: "kg", category: "appliances_small", image: "/rates/stabiliser.png" },
  { id: "ups", name: "UPS", rate: 180, unit: "unit", category: "appliances_small", image: "/rates/ups.png" },
  { id: "gym", name: "Gym Equipment", rate: 20, unit: "kg", category: "appliances_small", image: "/rates/gym.png" },
  { id: "battery_inverter", name: "Battery (Used with Inverters)", rate: 81, unit: "kg", category: "appliances_small", popular: true, image: "/rates/battery_inverter.png" },

  // IT & E-Waste
  { id: "laptop", name: "Laptop", rate: 700, unit: "unit", category: "it_ewaste", popular: true, image: "/rates/laptop.svg" },
  { id: "computer_cpu", name: "Computer CPU", rate: 700, unit: "unit", category: "it_ewaste", image: "/rates/computer_cpu.svg" },
  { id: "printer", name: "Printer/Scanner/LCD TV/LED TV", rate: 20, unit: "kg", category: "it_ewaste", image: "/rates/printer.png" },
  { id: "crt_monitor", name: "CRT Monitor", rate: 150, unit: "unit", category: "it_ewaste", image: "/rates/crt_monitor.png" },
  { id: "crt_tv", name: "CRT TV", rate: 200, unit: "unit", category: "it_ewaste", image: "/rates/crt_tv.png" },
  { id: "tablet", name: "Tablet", rate: 40, unit: "unit", category: "it_ewaste", image: "/rates/tablet.png" },

  // Vehicles
  { id: "scooty", name: "Scooty / Scooter", rate: 1800, unit: "unit", category: "vehicles", image: "/rates/scooty.png" },
  { id: "bike", name: "Bike", rate: 2500, unit: "unit", category: "vehicles", popular: true, image: "/rates/bike.svg" },
  { id: "car", name: "Car", rate: 20000, unit: "unit", category: "vehicles", image: "/rates/car.svg" },
];

export function RatesPage() {
  const [activeCat, setActiveCat] = useState("normal");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredRates = ALL_RATES.filter(r => {
    const matchCat = activeCat === "all" || r.category === activeCat;
    const matchSearch = !searchQuery ||
      r.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  const displayRates = searchQuery
    ? ALL_RATES.filter(r => r.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : filteredRates;

  const catEmoji: Record<string, string> = {
    normal: "♻️", appliances_large: "🏠", appliances_small: "⚡",
    it_ewaste: "💻", vehicles: "🚗",
  };

  return (
    <div className="bg-white dark:bg-[#050505] min-h-screen font-sans text-gray-900 dark:text-gray-100 selection:bg-brand-green-500/30 dark:selection:bg-emerald-500/30">
      
      {/* Hero */}
      <section className="relative pt-32 pb-16 px-4 text-center border-b border-gray-200 dark:border-white/5 overflow-hidden">
        <div className="absolute top-0 right-1/4 w-[30rem] h-[30rem] bg-emerald-600/10 rounded-full -translate-y-1/2 blur-[120px] pointer-events-none mix-blend-screen" />
        <div className="max-w-2xl mx-auto relative animate-fade-in-up z-10">
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white font-display tracking-tight leading-tight">
            Live Scrap <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-green-700 to-brand-green-500 dark:from-emerald-400 dark:to-teal-300 drop-shadow-sm">Rates</span>
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-4 text-lg">
            Transparent, real-time pricing for all categories of scrap. No hidden fees.
          </p>

          <div className="mt-8 relative max-w-md mx-auto group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search size={18} className="text-gray-600 dark:text-gray-500 group-focus-within:text-brand-green-700 dark:text-emerald-400 transition-colors" />
            </div>
            <input
              type="text"
              className="w-full pl-11 pr-4 py-3.5 bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 transition-all font-medium shadow-lg"
              placeholder="Search for newspaper, AC, laptop..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-5xl mx-auto px-4 py-12">
        {/* Category Tabs */}
        {!searchQuery && (
          <div className="flex overflow-x-auto no-scrollbar gap-3 mb-10 pb-2">
            <button
              onClick={() => setActiveCat("all")}
              className={`whitespace-nowrap px-6 py-3 rounded-full text-sm font-bold transition-all shadow-sm ${
                activeCat === "all"
                  ? "bg-brand-green-600 dark:bg-emerald-500 text-gray-950 shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                  : "bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              All Rates
            </button>
            {RATE_CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCat(cat.id)}
                className={`whitespace-nowrap px-6 py-3 rounded-full text-sm font-bold transition-all shadow-sm flex items-center gap-2 ${
                  activeCat === cat.id
                    ? "bg-brand-green-600 dark:bg-emerald-500 text-gray-950 shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                    : "bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/10 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                <span>{cat.emoji}</span> {cat.label}
              </button>
            ))}
          </div>
        )}

        {/* Results Info */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-black text-gray-900 dark:text-white font-display">
            {searchQuery
              ? `Search Results for "${searchQuery}"`
              : activeCat === "all" ? "All Current Rates" : RATE_CATEGORIES.find(c => c.id === activeCat)?.label}
            <span className="text-gray-600 dark:text-gray-500 font-medium ml-2 text-sm">({displayRates.length} items)</span>
          </h2>
          <div className="hidden sm:flex items-center gap-4 text-xs font-bold text-gray-600 dark:text-gray-500 uppercase tracking-wider">
            <span className="flex items-center gap-1"><TrendingUp size={14} className="text-brand-green-700 dark:text-emerald-400" /> High Demand</span>
            <span className="flex items-center gap-1"><Minus size={14} className="text-gray-500 dark:text-gray-400" /> Stable</span>
          </div>
        </div>

        {/* Rates Grid */}
        {displayRates.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {displayRates.map((item) => (
              <div
                key={item.id}
                className="bg-gray-50 dark:bg-[#0f0f0f] border border-gray-200 dark:border-white/10 rounded-2xl hover:border-brand-green-300 dark:hover:border-emerald-500/30 hover:shadow-md transition-all relative group overflow-hidden flex flex-col justify-between"
              >
                {item.popular && (
                  <div className="absolute top-0 right-0 z-10 bg-brand-green-600 dark:bg-emerald-500 text-white dark:text-gray-950 text-[10px] font-black px-2 py-0.5 rounded-bl-xl tracking-wider uppercase shadow-sm">
                    Popular
                  </div>
                )}

                <div className="p-4 pt-5 flex flex-col items-center text-center flex-1 justify-between">
                  <h3 className="font-bold text-sm text-gray-800 dark:text-gray-100 leading-snug min-h-[2.5rem] flex items-center justify-center">
                    {item.name}
                  </h3>
                  <div className="my-3 w-28 h-28 flex items-center justify-center">
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      className="w-full h-full object-contain drop-shadow-sm group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                </div>

                <div>
                  <div className="bg-gray-100/90 dark:bg-white/5 border-t border-gray-200/70 dark:border-white/5 py-2.5 px-3 flex items-baseline justify-center gap-1">
                    <span className="text-lg font-black text-brand-green-700 dark:text-emerald-400 font-mono leading-none">₹{item.rate}</span>
                    <span className="text-gray-500 dark:text-gray-400 text-xs font-semibold">/ {item.unit}</span>
                  </div>

                  {item.note && (
                    <div className="flex items-start gap-1.5 text-[11px] text-amber-600 dark:text-amber-400/90 bg-amber-500/10 px-3 py-2 border-t border-amber-500/20">
                      <Info size={13} className="shrink-0 mt-0.5" />
                      <span>{item.note}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-gray-50 dark:bg-[#0a0a0a] border border-gray-200 dark:border-white/5 rounded-2xl">
            <div className="text-4xl mb-4 opacity-50">🔍</div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No items found</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm max-w-md mx-auto">
              We couldn't find any scrap items matching your search. Try different keywords or browse categories.
            </p>
            <button
              onClick={() => { setSearchQuery(""); setActiveCat("all"); }}
              className="mt-6 px-6 py-2.5 bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white font-bold text-sm rounded-xl hover:bg-gray-50 dark:bg-white/10 transition-colors"
            >
              Clear Search
            </button>
          </div>
        )}

        <div className="mt-16 bg-gradient-to-br from-brand-green-50 to-white dark:from-emerald-950/40 dark:to-[#0a0a0a] border border-brand-green-200 dark:border-emerald-500/20 rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden shadow-sm">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-green-500/5 dark:bg-emerald-500/5 rounded-full blur-3xl pointer-events-none mix-blend-screen" />
          <div className="relative z-10">
            <h3 className="text-2xl font-black text-gray-900 dark:text-white font-display mb-2">Ready to sell your scrap?</h3>
            <p className="text-gray-600 dark:text-emerald-300/90 max-w-md text-sm leading-relaxed">
              Our rates are updated regularly based on market conditions. Schedule a pickup today to lock in the current prices.
            </p>
          </div>
          <Link
            to="/book"
            className="relative z-10 shrink-0 inline-flex items-center justify-center gap-2 px-8 py-4 bg-brand-green-600 text-white dark:bg-emerald-500 dark:text-gray-950 font-black text-sm rounded-xl shadow-lg shadow-brand-green-600/30 dark:shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:bg-brand-green-700 dark:hover:bg-emerald-400 hover:scale-105 transition-all"
          >
            <img src="/icons/schedule-pickup-3d.svg" alt="" className="w-6 h-6 object-contain drop-shadow-sm" />
            Schedule a Pickup
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
