import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "./lib/supabase";
import { databaseCategory, databaseId, databaseUnit, ManagedProduct, RateRow, resolveRates, validImage, validRate } from "./rateCatalog";

type RateContext = ReturnType<typeof resolveRates> & {
  status: "loading" | "ready" | "offline" | "setup";
  reload: () => Promise<void>;
  save: (product: ManagedProduct) => Promise<void>;
};
const Context = createContext<RateContext | null>(null);
const baseFields = "id,rate_per_unit,unit,updated_at,name,is_hot";
const fields = "id,rate_per_unit,unit,updated_at,name,is_hot,card_details";

export function RateProvider({children}: {children: React.ReactNode}) {
  const [rows, setRows] = useState<RateRow[]>([]);
  const [status, setStatus] = useState<RateContext["status"]>("loading");
  const revision = useRef(0);
  const rates = useMemo(() => resolveRates(rows), [rows]);

  const reload = useCallback(async () => {
    const request = ++revision.current;
    try {
      // Existing installations can still read prices before the admin schema is installed.
      const response = await supabase.from("scrap_rates").select(fields).order("id");
      const setup = response.error?.code === "42703";
      const {data,error} = setup ? await supabase.from("scrap_rates").select(baseFields).order("id") : response;
      if (request !== revision.current) return;
      if (error || !data) throw error;
      setRows(data as RateRow[]);
      setStatus(setup ? "setup" : "ready");
    } catch {
      if (request === revision.current) setStatus("offline");
    }
  }, []);

  useEffect(() => {
    const refresh = () => { if (!document.hidden) void reload(); };
    void reload();
    const timer = window.setInterval(refresh, 60000);
    window.addEventListener("focus", refresh);
    return () => {
      revision.current++;
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [reload]);

  async function save(item: ManagedProduct) {
    if (status !== "ready" || !item.name.trim() || !validRate(item.rate) || !validImage(item.image)) {
      throw new Error("Check the product details and database connection.");
    }
    const id = item.row?.id ?? databaseId(item.id);
    const changes = {
      name:item.name.trim(), unit:databaseUnit(item), rate_per_unit:item.rate, is_hot:!!item.popular,
      card_details:{active:item.active, category:item.category, bookingCategory:item.bookingCategory,
        image:item.image, note:item.note?.trim() ?? ""},
    };
    const table = supabase.from("scrap_rates");
    const update = () => {
      const query = table.update(changes).eq("id", id).eq("rate_per_unit", item.row!.rate_per_unit);
      return item.row!.updated_at ? query.eq("updated_at",item.row!.updated_at) : query.is("updated_at",null);
    };
    const query = item.row ? update() : table.insert({id, category:databaseCategory(item), ...changes});
    const {data, error} = await query.select(fields).maybeSingle();
    if (error || !data || data.rate_per_unit !== item.rate || data.unit !== changes.unit || !data.card_details) {
      void reload();
      if (error?.code === "42501") throw new Error("Supabase denied this change. Check your admin access.");
      if (!error || error.code === "23505") throw new Error("The product changed or access was denied. Reopen it to see the current details.");
      throw new Error("Could not save the product. Please check the connection and database setup.");
    }
    revision.current++;
    setRows(previous => [...previous.filter(row => row.id !== id), data as RateRow]);
  }

  return <Context.Provider value={{...rates, status, reload, save}}>{children}</Context.Provider>;
}

export function useRates() {
  const value = useContext(Context);
  if (!value) throw new Error("RateProvider is missing");
  return value;
}
