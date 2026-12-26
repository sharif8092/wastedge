import React from "react";
import { Link } from "react-router-dom";
import { SCRAP_OBJECTS } from "../data";

function getTickerImage(id: string): string {
  switch (id) {
    case "appliances_ac":
      return "/rates/split_ac.png";
    case "window_ac_1_5":
      return "/rates/window_ac.png";
    case "fridge_side":
      return "/rates/fridge_sidebyside.png";
    case "fridge_double":
      return "/rates/fridge_double.png";
    case "washing_front":
      return "/rates/washing_front.png";
    case "washing_top":
      return "/rates/washing_top.png";
    case "washing_semi":
      return "/rates/washing_semi.png";
    case "microwave_oven":
      return "/rates/microwave.png";
    case "laptop":
      return "/rates/laptop.png";
    case "computer_cpu":
      return "/rates/computer_cpu.svg";
    case "smartphones_dead":
      return "/rates/tablet.png";
    case "battery_car":
      return "/rates/battery_inverter.png";
    case "geyser_old":
      return "/rates/geyser.png";
    case "newspapers":
      return "/rates/newspaper.png";
    case "carton":
      return "/rates/cardboard.png";
    case "office_records":
      return "/rates/office_paper.png";
    case "textbooks":
      return "/rates/books.svg";
    case "pet_bottles":
      return "/rates/plastic.svg";
    case "plastic_crates":
      return "/rates/plastic_appliances.png";
    case "copper_wire":
      return "/rates/copper.svg";
    case "brass_utensils":
      return "/rates/brass.png";
    case "iron_beams":
      return "/rates/iron.svg";
    case "aluminum_alloy":
      return "/rates/aluminium.svg";
    case "steel_sinks":
      return "/rates/steel.svg";
    default:
      return "/rates/motor_fan.svg";
  }
}

export function LiveRateTicker() {
  return (
    <div
      className="bg-gray-900 text-white border-b border-gray-800 py-2 overflow-hidden"
      aria-label="Live indicative scrap rates ticker"
    >
      <div className="flex animate-marquee pause-marquee-hover gap-5 whitespace-nowrap items-center">
        {[...SCRAP_OBJECTS, ...SCRAP_OBJECTS].map((obj, i) => (
          <Link
            key={i}
            to="/rates"
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-xs transition-colors shrink-0"
          >
            <img
              src={getTickerImage(obj.id)}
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
  );
}
