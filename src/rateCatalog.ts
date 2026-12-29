import { SCRAP_OBJECTS } from "./data";

export interface RateItem {
  id: string;
  name: string;
  rate: number;
  unit: "kg" | "unit";
  category: string;
  note?: string;
  popular?: boolean;
  image: string;
}

export const RATE_CARD: RateItem[] = [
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
  { id: "copper", name: "Copper", rate: 505, unit: "kg", category: "metals", image: "/rates/copper.svg" },
  { id: "brass", name: "Brass", rate: 325, unit: "kg", category: "metals", image: "/rates/brass.png" },
  { id: "aluminium", name: "Aluminium", rate: 112, unit: "kg", category: "metals", image: "/rates/aluminium.svg" },
  { id: "aluminium_can", name: "Aluminium Can", rate: 40, unit: "kg", category: "metals", image: "/rates/aluminium_can.svg" },
  { id: "steel", name: "Steel", rate: 42, unit: "kg", category: "metals", image: "/rates/steel.svg" },
  { id: "iron", name: "Iron", rate: 25, unit: "kg", category: "metals", image: "/rates/iron.svg" },
  { id: "glass", name: "Glass", rate: 2, unit: "kg", category: "normal", note: "Picked only with other items", image: "/rates/glass.svg" },
  { id: "clothes", name: "Clothes", rate: 5, unit: "kg", category: "normal", note: "Picked only with other items", image: "/rates/clothes.svg" },

  // 5. Vehicles
  { id: "scooty", name: "Scooty / Scooter", rate: 1800, unit: "unit", category: "vehicles", image: "/rates/scooty.png" },
  { id: "bike", name: "Bike", rate: 2500, unit: "unit", category: "vehicles", image: "/rates/bike.svg" },
  { id: "car", name: "Car", rate: 20000, unit: "unit", category: "vehicles", image: "/rates/car.svg" },
];


// The public rate card and booking form use different identifiers for some items.
const bookingIds: Record<string, string> = {
  appliances_ac: "split_ac_1_5ton", window_ac_1_5: "window_ac_1_5ton",
  fridge_side: "fridge_sidebyside", microwave_oven: "microwave", battery_car: "battery_inverter",
  geyser_old: "geyser", copper_wire: "copper", brass_utensils: "brass", aluminum_alloy: "aluminium",
  steel_sinks: "steel", iron_beams: "iron", newspapers: "newspaper", office_records: "office_paper",
  textbooks: "books", carton: "cardboard", pet_bottles: "plastic", machinery_motor: "motor_fan",
};

// Reuse unambiguous existing Supabase rows. Model-specific and differently
// measured items need independent prices, e.g. a geyser per kg vs per piece.
const existingIds: Record<string, string> = {
  fridge_double: "a2", microwave: "a4", smartphones_dead: "e2", battery_inverter: "e4",
  iron: "m1", copper: "m2", aluminium: "m3", brass: "m4", steel: "m5",
  newspaper: "p1", cardboard: "p2", office_paper: "p3", books: "p4",
  plastic: "pl1", plastic_crates: "pl2",
};
export const databaseId = (id: string) => existingIds[id] ?? "wc_" + id;
export const databaseUnit = (item: RateItem) => item.unit === "unit" ? "piece" : "kg";
export function databaseCategory(item: RateItem) {
  if (["plastic", "plastic_crates"].includes(item.id)) return "PLASTIC";
  if (item.id === "battery_inverter") return "EWASTE";
  return ({appliances_large:"APPLIANCES", appliances_small:"APPLIANCES", metals:"METAL",
    it_ewaste:"EWASTE", normal:"PAPER", vehicles:"VEHICLES"} as Record<string,string>)[item.category];
}

const bookingOnly: RateItem[] = SCRAP_OBJECTS.filter(o => !RATE_CARD.some(i => i.id === (bookingIds[o.id] ?? o.id)))
  .map(o => ({id:o.id, name:o.name, rate:o.rate, image:o.image, unit:o.unit === "pc" ? "unit" : "kg",
    category:o.id === "smartphones_dead" ? "it_ewaste" : "normal"}));
export const catalog = [...RATE_CARD, ...bookingOnly];
export const categoryLabels: Record<string,string> = {
  appliances_large: "Large appliances", appliances_small: "Small appliances",
  it_ewaste: "Laptops & e-waste", normal: "Paper, clothes & more", metals: "Metals", vehicles: "Vehicle scrap",
};

export interface Product extends RateItem {
  active: boolean;
  bookingCategory: string;
}
export interface RateRow {
  id: string;
  rate_per_unit: number;
  unit: string;
  updated_at: string | null;
  name?: string;
  is_hot?: boolean;
  card_details?: { category:string; image:string; note:string; active:boolean; bookingCategory:string } | null;
}
export type ManagedProduct = Product & {row?:RateRow; mismatch?:boolean};
export const validRate = (value: number) => Number.isFinite(value) && value > 0 && value <= 9999999 && Number(value.toFixed(2)) === value;
export function validImage(value: string) {
  if (value === "/logo-icon.png") return true;
  if (/^\/(rates|illustrations)\/[\w.-]+\.(png|jpe?g|webp|svg)$/i.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && value.length <= 1000;
  } catch { return false; }
}

const originalBooking = new Map(SCRAP_OBJECTS.map(o => [bookingIds[o.id] ?? o.id, o]));
export function defaultBookingCategory(category: string) {
  return ({appliances_large:"cat-4", it_ewaste:"cat-4", appliances_small:"cat-5", metals:"cat-3",
    normal:"cat-2", vehicles:"cat-7"} as Record<string,string>)[category];
}

export function resolveRates(rows: RateRow[]) {
  const stored = new Map(rows.map(row => [row.id, row]));
  const all: ManagedProduct[] = [];
  function add(id:string, row?:RateRow, fallback?:RateItem) {
    const details = row?.card_details;
    const original = originalBooking.get(id);
    const unit = row?.unit === "kg" ? "kg" : "unit";
    const mismatch = !!row && (!validRate(row.rate_per_unit) ||
      !["piece","kg"].includes(row.unit) ||
      (!details && fallback && row.unit !== databaseUnit(fallback)));
    if (row && details && row.name && Object.hasOwn(categoryLabels,details.category) && validImage(details.image)) {
      all.push({id, name:row.name, ...details, unit, popular:row.is_hot, rate:row.rate_per_unit, row, mismatch});
    } else if (fallback) {
      all.push({...fallback, row, mismatch, active:true, rate:row && !mismatch ? row.rate_per_unit : fallback.rate,
        bookingCategory:original?.category_id ?? defaultBookingCategory(fallback.category)});
    }
  }
  for (const item of catalog) add(item.id, stored.get(databaseId(item.id)), item);
  // Older combined products are visible to admins without duplicating the model-specific public listings.
  const known = new Set(catalog.map(i=>databaseId(i.id)));
  for (const row of rows) {
    if (!known.has(row.id) && !row.id.startsWith("wc_new_") && row.name) {
      const category = row.id.startsWith("e") ? "it_ewaste" : row.id.startsWith("pl") ? "normal"
        : row.id.startsWith("m") ? "metals" : /^a[1-4]$/.test(row.id) ? "appliances_large" : "appliances_small";
      const id = "legacy_" + row.id;
      if (row.card_details) add(id,row);
      else all.push({id, name:row.name, category, rate:row.rate_per_unit, unit:row.unit==="kg"?"kg":"unit",
        active:false, bookingCategory:defaultBookingCategory(category), image:"/logo-icon.png", row});
    }
    if (row.id.startsWith("wc_new_") && row.card_details) add(row.id.slice(3), row);
  }
  const available = all.filter(item=>item.active && !item.mismatch);
  const items = available.filter(i=>i.row?.card_details || !bookingOnly.some(o=>o.id===i.id));
  const booking = available.map(item => {
    const original = originalBooking.get(item.id);
    const useLabel = original && !item.row?.card_details;
    return {id:original?.id ?? item.id, name:useLabel ? original.name : item.name,
      popular_label:useLabel ? original.popular_label : item.name,
      rate:item.rate, image:item.image, category_id:item.bookingCategory, unit:item.unit === "kg" ? "kg" : "pc"};
  });
  const ticker = booking.filter(o=>SCRAP_OBJECTS.some(b=>b.id===o.id) || available.some(i=>i.id===o.id && i.popular));
  const price = (...ids:string[]) => {
    const values = available.filter(item=>ids.includes(item.id)).map(i=>i.rate);
    return values.length ? "₹" + Math.max(...values).toLocaleString("en-IN") : "";
  };
  return {all, items, booking, ticker, price};
}
