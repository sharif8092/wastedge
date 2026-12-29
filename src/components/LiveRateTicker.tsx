import React from "react";
import { Link } from "react-router-dom";
import { useRates } from "../RateProvider";

export function LiveRateTicker() {
  const { ticker: SCRAP_OBJECTS } = useRates();
  if (!SCRAP_OBJECTS.length) return null;
  return (
    <div
      className="bg-gray-900 text-white border-b border-gray-800 py-2 overflow-hidden"
      aria-label="Live indicative scrap rates ticker"
    >
      <div style={{ animationDuration: Math.max(80, SCRAP_OBJECTS.length * 3.2) + "s" }} className="flex w-max animate-marquee pause-marquee-hover whitespace-nowrap items-center">
        <div className="flex gap-5 pr-5 items-center shrink-0">
          {SCRAP_OBJECTS.map((obj) => (
            <Link
              key={obj.id}
              to="/rates"
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-xs transition-colors shrink-0"
            >
              <img
                src={obj.image}
                alt=""
                aria-hidden="true"
                className="w-4 h-4 object-contain"
              />
              <span className="font-semibold text-gray-100">{obj.popular_label}</span>
              <span className="font-mono font-bold text-brand-green-400">₹{obj.rate}/{obj.unit}</span>
            </Link>
          ))}
        </div>
        <div className="flex gap-5 pr-5 items-center shrink-0" aria-hidden="true">
          {SCRAP_OBJECTS.map((obj) => (
            <Link
              key={`dup-${obj.id}`}
              to="/rates"
              tabIndex={-1}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-xs transition-colors shrink-0"
            >
              <img
                src={obj.image}
                alt=""
                aria-hidden="true"
                className="w-4 h-4 object-contain"
              />
              <span className="font-semibold text-gray-100">{obj.popular_label}</span>
              <span className="font-mono font-bold text-brand-green-400">₹{obj.rate}/{obj.unit}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
