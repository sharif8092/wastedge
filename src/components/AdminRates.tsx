import React, {useState} from "react";
import {Pencil, Plus, RefreshCw} from "lucide-react";
import {useRates} from "../RateProvider";
import {categoryLabels, defaultBookingCategory, ManagedProduct, validImage, validRate} from "../rateCatalog";
import {SEED_CATEGORIES} from "../data";

const input = "mt-1 w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm font-normal";
const primary = "inline-flex items-center gap-2 rounded-xl bg-brand-green-700 hover:bg-brand-green-800 text-white text-sm font-bold px-4 py-3 disabled:opacity-50";
const blank: ManagedProduct = {
  id:"", name:"", category:"normal", rate:0, unit:"kg", image:"/logo-icon.png",
  bookingCategory:"cat-2", active:true, popular:false, note:"",
};

export function AdminRates() {
  const {all, items, status, save, reload} = useRates();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [draft, setDraft] = useState<ManagedProduct|null>(null);
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const filtered = all.filter(item => (!filter || item.category === filter) && item.name.toLowerCase().includes(search.trim().toLowerCase()));
  const valid = /^[0-9]+(\.[0-9]{1,2})?$/.test(amount) && validRate(Number(amount));
  const duplicate = draft && all.some(o=>o.id!==draft.id && o.name.toLowerCase()===draft.name.trim().toLowerCase());

  function edit(item: ManagedProduct) {
    setDraft(item);
    setAmount(item.rate ? String(item.rate) : "");
    setMessage("");
    setError("");
  }
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!draft || !valid || busy || duplicate) return;
    setBusy(true);
    setError("");
    try {
      await save({...draft, id:draft.id || "new_" + Array.from(crypto.getRandomValues(new Uint8Array(12)), n => n.toString(16).padStart(2, "0")).join(""), rate:Number(amount)});
      setMessage(draft.name.trim() + " saved at ₹" + Number(amount).toLocaleString("en-IN") + "/" + draft.unit);
      setDraft(null);
      setSearch("");
      setFilter("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save. Please retry.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="text-left space-y-4">
      <div className="flex items-center flex-wrap justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Rate Card</h2>
          <p className="text-sm text-gray-600 mt-1">{items.length} on rate card · {all.filter(i=>!i.active).length} hidden</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => void reload()} disabled={busy} className="p-3 rounded-xl border border-gray-200" aria-label="Refresh rates"><RefreshCw size={18}/></button>
          {!draft && <button type="button" onClick={()=>edit(blank)} className={primary}><Plus size={17}/>Add product</button>}
        </div>
      </div>
      {status !== "ready" && <p role="status" className="p-3 rounded-xl bg-amber-50 text-amber-900 text-sm">
        {status === "loading" ? "Loading prices..." : status === "setup" ? "Read-only mode. Apply the RATE CARD section of DATABASE_SCHEMA.sql in Supabase, then refresh." : "Database unavailable. Refresh to reconnect before saving."}
      </p>}
      {message && <p role="status" className="text-brand-green-800 bg-brand-green-50 rounded-xl p-3">{message}</p>}
      {draft ? (
        <form onSubmit={submit} className="bg-white p-5 rounded-2xl border border-gray-200 grid gap-4 sm:grid-cols-2 text-sm font-semibold">
          <h3 className="sm:col-span-2 text-lg font-bold">{draft.id ? "Edit product" : "Add product"}</h3>
          <label className="sm:col-span-2">Product name
            <input autoFocus required maxLength={100} className={input} value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})}/>
            {duplicate && <span className="text-red-700">This name is already listed.</span>}
          </label>
          <label>Rate card category
            <select className={input} value={draft.category} onChange={e=>setDraft({...draft,category:e.target.value,bookingCategory:defaultBookingCategory(e.target.value)})}>
              {Object.entries(categoryLabels).map(([key,label])=><option key={key} value={key}>{label}</option>)}
            </select>
          </label>
          <label>Booking category
            <select className={input} value={draft.bookingCategory} onChange={e=>setDraft({...draft,bookingCategory:e.target.value})}>
              {SEED_CATEGORIES.map(o=><option key={o.id} value={o.id}>{o.category_name}</option>)}
            </select>
          </label>
          <label>Price (₹)
            <input required inputMode="decimal" value={amount} onChange={e=>setAmount(e.target.value)} className={input}/>
            {amount && !valid && <span className="text-red-700">Enter ₹0.01 to ₹99,99,999 with up to two decimal places.</span>}
          </label>
          <label>Unit
            <select className={input} value={draft.unit} onChange={e=>setDraft({...draft,unit:e.target.value==="kg"?"kg":"unit"})}>
              <option value="kg">Per kg</option><option value="unit">Per piece</option>
            </select>
          </label>
          <div className="sm:col-span-2 flex items-center gap-3">
            {validImage(draft.image) && <img referrerPolicy="no-referrer" className="size-16 object-contain" src={draft.image} alt="Product preview"/>}
            <label className="flex-1 min-w-0">Image URL or site path
              <input required maxLength={1000} className={input} value={draft.image} onChange={e=>setDraft({...draft,image:e.target.value.trim()})}/>
              {!validImage(draft.image) && <span className="text-red-700">Use an HTTPS image link or a local /rates/ or /illustrations/ image.</span>}
            </label>
          </div>
          <label className="sm:col-span-2">Customer note (optional)
            <input className={input} maxLength={180} value={draft.note ?? ""} onChange={e=>setDraft({...draft,note:e.target.value})}/>
          </label>
          <label><input type="checkbox" checked={!!draft.popular} onChange={e=>setDraft({...draft,popular:e.target.checked})}/> Mark as popular</label>
          <label><input type="checkbox" checked={draft.active} onChange={e=>setDraft({...draft,active:e.target.checked})}/> Available to customers</label>
          {error && <p role="alert" className="sm:col-span-2 text-red-700">{error}</p>}
          <div className="sm:col-span-2 flex gap-3">
            <button disabled={busy || !valid || status!=="ready" || !draft.name.trim() || !!duplicate || !validImage(draft.image)} className={primary}>{busy ? "Saving..." : "Save product"}</button>
            <button type="button" disabled={busy} onClick={()=>setDraft(null)} className="p-2">Cancel</button>
          </div>
        </form>
      ) : <>
        <div className="flex gap-3 flex-wrap">
          <input type="search" aria-label="Search rate card" placeholder="Search by item name" className="flex-1 min-w-40 bg-white rounded-xl border border-gray-200 p-3" value={search} onChange={e=>setSearch(e.target.value)} />
          <select aria-label="Filter category" className="border rounded-xl p-3 bg-white" value={filter} onChange={e=>setFilter(e.target.value)}>
            <option value="">All categories</option>
            {Object.entries(categoryLabels).map(([key,label])=><option key={key} value={key}>{label}</option>)}
          </select>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl divide-y divide-gray-100">
          {!filtered.length && <p className="p-5">No matching items.</p>}
          {filtered.map(item => (
            <div key={item.id} className="p-4 flex flex-wrap gap-3 items-center">
              <img src={item.image} alt="" loading="lazy" className="size-12 rounded-xl object-contain bg-brand-green-50 p-1"/>
              <div className="flex-1 min-w-28 break-words">
                <h3 className="font-semibold text-sm">{item.name}</h3>
                <p className="text-xs text-gray-600">{categoryLabels[item.category]} · {item.mismatch ? "Check unit or price" : !item.active ? "Hidden" : !items.some(i=>i.id===item.id) ? "Booking only" : item.row ? "Database" : "Default price"}</p>
              </div>
              <strong className="tabular-nums text-sm">₹{item.rate.toLocaleString("en-IN")}/{item.unit}</strong>
              <button type="button" onClick={()=>edit(item)} aria-label={"Edit " + item.name} className="inline-flex gap-2 items-center rounded-xl px-3 py-2 text-sm text-brand-green-800 bg-brand-green-50"><Pencil size={15}/>Edit</button>
            </div>
          ))}
        </div>
      </>}
    </section>
  );
}
