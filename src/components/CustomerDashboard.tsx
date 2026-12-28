import { WhatsAppOptIn } from "./WhatsApp";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft, ArrowUpRight, Bell, Camera, Check, ChevronDown, CircleHelp, Home,
  LayoutDashboard, LogOut, MapPin, MessageCircle, Package, Phone, Plus,
  RotateCcw, Search, Tag, Truck, User, X,
} from "lucide-react";
import type { Vendor, Profile, PickupRequest, Category, Notification, PickupRequestStatus } from "../types";
import { PickupLocation, usePickupLocation } from "./PickupLocation";
import { mapLink, validPoint } from "../lib/pickupLocation";

interface CustomerDashboardProps {
  profile: Profile;
  requests: PickupRequest[];
  categories: Category[];
  notifications: Notification[];
  onLogout: () => void;
  onCreateRequest: (request: Omit<PickupRequest, "id" | "customer_id" | "created_at" | "updated_at">) => Promise<PickupRequest | null>;
  onCancelRequest: (requestId: string) => Promise<void>;
  onUpdateProfile: (name: string, phone: string) => Promise<boolean>;
  onMarkNotificationRead: (notifId: string) => void;
  allProfiles: Profile[]; // to show assigned vendor business name
  vendors: Vendor[];
  pickupLoadFailed: boolean;
}

const stages = ["pending", "assigned", "accepted", "in_progress", "completed"] as const;
const labels: Record<PickupRequestStatus, string> = {
  pending: "Pending", assigned: "Assigned", accepted: "Accepted",
  in_progress: "In progress", completed: "Completed", cancelled: "Cancelled",
};
const statusText = {
  pending: "Waiting for a collector to be assigned.",
  assigned: "Waiting for the collector to accept.",
  accepted: "The collector has accepted your pickup.",
  in_progress: "Your pickup is in progress.",
};
const card = "rounded-2xl border border-gray-200 bg-white";
const field = "w-full min-w-0 rounded-xl border border-gray-300 bg-white px-3.5 py-3 text-sm font-normal text-gray-900";
const button = "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait";
const primary = button + " bg-brand-green-700 text-white hover:bg-brand-green-800";
const secondary = button + " bg-white border border-gray-200 text-gray-800 hover:bg-gray-50";
const action = "inline-flex items-center justify-center gap-1.5 py-2 text-sm font-semibold text-brand-green-800 hover:underline cursor-pointer";
const date = (value: string) => new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const fullAddress = (r: PickupRequest) => [r.address, r.city, r.state, r.pincode].filter(Boolean).join(", ");
const isActive = (r: PickupRequest) => r.status !== "completed" && r.status !== "cancelled";
const support = "919650466229";

export function CustomerDashboard(props: CustomerDashboardProps) {
  const { profile, requests, vendors, notifications, categories, allProfiles, pickupLoadFailed } = props;
  const [page, setPage] = useState<"pickups" | "new" | "profile" | "alerts">("pickups");
  const [past, setPast] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [repeat, setRepeat] = useState<PickupRequest | null>(null);
  const [cancelling, setCancelling] = useState<string | null>(null);
  const mine = requests.filter(r => r.customer_id === profile.id);
  const active = mine.filter(isActive);
  const history = mine.filter(r => !isActive(r));
  const alerts = notifications.filter(n => n.user_id === profile.id);
  const unread = alerts.filter(n => !n.is_read).length;
  const category = (r: PickupRequest) => categories.find(c => c.id === r.category_id)?.category_name || "Scrap pickup";
  const collector = (r: PickupRequest) => vendors.find(v => v.user_id === r.vendor_id)?.business_name ||
    allProfiles.find(p => p.id === r.vendor_id)?.full_name;
  const rows = past ? history : active;
  const visible = rows.filter(r => (!filter || r.status === filter) &&
    [r.id, category(r), r.description, fullAddress(r), collector(r)].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const recent = mine.find(r => validPoint(r) && r.address && r.city && r.state && /^[1-9]\d{5}$/.test(r.pincode));
  function changeList(showPast: boolean) {
    setPast(showPast);
    setQuery("");
    setFilter("");
    setExpanded(null);
  }
  function go(next: typeof page) {
    setPage(next);
    window.scrollTo(0, 0);
  }
  function start(request: PickupRequest | null = null) {
    setRepeat(request);
    go("new");
  }
  async function cancel(id: string) {
    if (cancelling || !window.confirm("Cancel this pickup?")) return;
    setCancelling(id);
    try { await props.onCancelRequest(id); }
    finally { setCancelling(null); }
  }

  return (
    <div className="min-h-screen bg-[#f5f7f4] text-gray-900">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-8">
          <Link to="/" aria-label="Wastedge home" className="flex items-center gap-2">
            <img src="/logo-icon.png" alt="" className="size-9 object-contain" />
            <span className="font-display text-xl font-extrabold tracking-tight text-brand-green-900">Wastedge</span>
          </Link>
          <nav className="flex items-center gap-2 sm:gap-5" aria-label="Account">
            <Link to="/" aria-label="Back to Home" className={action}><Home size={18}/><span className="hidden sm:inline">Home</span></Link>
            <button aria-label={`Notifications, ${unread} unread`} className="relative p-2 cursor-pointer" onClick={() => go(page === "alerts" ? "pickups" : "alerts")}>
              <Bell size={20}/>{unread > 0 && <span className="absolute top-0 right-0 rounded-full bg-brand-green-700 px-1 text-[10px] font-bold text-white">{unread}</span>}
            </button>
            <button aria-label="My profile" onClick={() => go(page === "profile" ? "pickups" : "profile")} className="flex items-center gap-2 cursor-pointer">
              <span className="grid size-10 place-items-center rounded-full bg-brand-green-100 font-bold text-brand-green-900">{profile.full_name.trim()[0]?.toUpperCase() || <User size={18}/>}</span>
              <span className="hidden sm:block max-w-40 truncate text-sm font-semibold">{profile.full_name}</span>
            </button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
        {profile.role === "admin" && <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-brand-green-100 px-4 py-2 text-sm text-brand-green-900">
          <span><b>Customer view</b> · Changes apply to your admin account.</span>
          <Link to="/admin-dashboard" className={action}><LayoutDashboard size={16}/> Back to Admin</Link>
        </div>}
        {page !== "pickups" && <button className={action + " mb-4"} onClick={() => go("pickups")}><ArrowLeft size={17}/> My pickups</button>}
        {pickupLoadFailed && <p role="alert" className="mb-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Couldn't refresh pickups. Retrying automatically.</p>}
        {page === "pickups" && <>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">My pickups</h1>
            <button className={primary} onClick={() => start()}><Plus size={18}/> New pickup</button>
          </div>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] items-start">
            <section className="min-w-0">
              <div className="mb-4 flex gap-6 border-b border-gray-200">
                {[false, true].map(showPast => <button key={String(showPast)} aria-pressed={past === showPast} onClick={() => changeList(showPast)}
                  className={`flex items-center gap-2 pb-3 text-sm font-bold cursor-pointer border-b-2 ${past === showPast ? "border-brand-green-700 text-brand-green-800" : "border-transparent text-gray-600"}`}>
                  {showPast ? "History" : "Active"} <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs">{showPast ? history.length : active.length}</span>
                </button>)}
              </div>
              {(rows.length > 1 || query || filter) && <div className="mb-4 flex gap-2">
                <label className="relative min-w-0 flex-1">
                  <Search className="absolute top-3.5 left-3 text-gray-500" size={17}/>
                  <input type="search" aria-label="Search pickups" placeholder="Search by item, address or ID" value={query} onChange={e => setQuery(e.target.value)} className={field + " pl-10"}/>
                </label>
                <select aria-label="Pickup status" value={filter} onChange={e => setFilter(e.target.value)} className="max-w-[42%] rounded-xl border border-gray-300 bg-white px-2 text-sm">
                  <option value="">All statuses</option>
                  {(past ? ["completed","cancelled"] as const : stages.slice(0,-1)).map(s => <option key={s} value={s}>{labels[s]}</option>)}
                </select>
              </div>}
              {!visible.length && !pickupLoadFailed && <div className={card + " px-5 py-10 text-center"}>
                {query || filter ? <>
                  <h2 className="text-xl font-bold">No matching pickups</h2>
                  <button className={action} onClick={() => changeList(past)}>Clear filters</button>
                </> : <>
                  <img src="/illustrations/pickup-van-3d.png" alt="" className="mx-auto mb-4 h-32 w-48 object-contain" />
                  <h2 className="text-xl font-bold">{past ? "No past pickups" : "No active pickups"}</h2>
                  <p className="mt-2 text-sm text-gray-600">{past ? "Completed and cancelled pickups will appear here." : "Start a pickup or check what your scrap is worth."}</p>
                  {!past && <Link className={action + " mt-3"} to="/book">Estimate your payout <ArrowUpRight size={16}/></Link>}
                </>}
              </div>}
              <div className="space-y-4">
                {visible.map(r => {
                  const open = expanded === r.id;
                  const person = allProfiles.find(p => p.id === r.vendor_id);
                  const phone = person?.phone?.replace(/\D/g,"").replace(/^91(?=\d{10}$)/,"");
                  const stage = stages.findIndex(s => s === r.status);
                  return <article key={r.id} className={card + " p-4 sm:p-6 break-words"}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 gap-3">
                        <div className="hidden sm:grid size-11 shrink-0 place-items-center rounded-xl bg-brand-green-50 text-brand-green-700"><Package size={22}/></div>
                        <div className="min-w-0">
                          <h2 className="font-bold text-lg leading-tight">{category(r)}</h2>
                          <p className="mt-1 text-xs text-gray-600">{date(r.created_at)} · {r.id}</p>
                        </div>
                      </div>
                      <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${r.status === "pending" ? "bg-amber-50 text-amber-800" : r.status === "cancelled" ? "bg-gray-100 text-gray-600" : "bg-brand-green-50 text-brand-green-800"}`}>{labels[r.status]}</span>
                    </div>
                    {r.description && <p className={"mt-4 text-sm text-gray-700 " + (open ? "whitespace-pre-wrap" : "line-clamp-2")}>{r.description}</p>}
                    {!past && <div className="my-4 rounded-xl bg-gray-50 p-4">
                      <div aria-hidden="true" className="mb-3 flex gap-1">{stages.map((s,i) => <span key={s} className={"h-1.5 flex-1 rounded-full " + (i <= stage ? "bg-brand-green-600" : "bg-gray-200")}/>)}</div>
                      <p className="text-sm font-medium text-gray-700">{statusText[r.status as keyof typeof statusText]}</p>
                    </div>}
                    <div className="mt-3 flex items-start gap-2 text-sm text-gray-700">
                      <MapPin size={17} className="mt-0.5 shrink-0"/><span className="min-w-0">{fullAddress(r)}</span>
                    </div>
                    {r.vendor_id && <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                      <Truck size={17}/>{collector(r) || "Assigned collector"}
                      {!past && phone && /^[6-9]\d{9}$/.test(phone) && <a href={`tel:+91${phone}`} className={action}><Phone size={14}/> Call collector</a>}
                    </div>}
                    {open && <div className="mt-4 space-y-3 text-sm">
                      <WhatsAppOptIn pickup={r.id} />
                      {stage >= 0 && <ol className="flex flex-wrap gap-3">{stages.map((s,i) => <li key={s} className={"flex items-center gap-1 " + (i <= stage ? "font-semibold text-brand-green-800" : "text-gray-500")}>{i <= stage && <Check size={14}/>}{labels[s]}</li>)}</ol>}
                      {r.notes && <p>Notes · {r.notes}</p>}
                      {!!r.image_urls?.length && <div className="flex flex-wrap gap-2">{r.image_urls.map((src,i) => <img src={src} key={i} alt={`Pickup photo ${i+1}`} className="size-24 rounded-xl object-cover"/>)}</div>}
                      <div className="flex flex-wrap justify-between gap-2">
                        <a className={action} target="_blank" rel="noreferrer" href={`https://wa.me/${support}?text=${encodeURIComponent("Hi Wastedge, I need help with pickup " + r.id)}`}><MessageCircle size={16}/> Get help with this pickup</a>
                        {r.status === "pending" && <button className="cursor-pointer py-2 font-semibold text-red-700" disabled={!!cancelling} onClick={() => cancel(r.id)}>{cancelling === r.id ? "Cancelling..." : "Cancel pickup"}</button>}
                      </div>
                    </div>}
                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-gray-100 pt-2">
                      <button aria-expanded={open} className={action} onClick={() => setExpanded(open ? null : r.id)}>{open ? "Less" : "Details"} <ChevronDown size={16} className={open ? "rotate-180" : ""}/></button>
                      {validPoint(r) && <a href={mapLink(r)} target="_blank" rel="noreferrer" className={action}>View pin <ArrowUpRight size={15}/></a>}
                      {past && <button className={action + " ml-auto"} onClick={() => start(r)}><RotateCcw size={15}/> Book again</button>}
                    </div>
                  </article>;
                })}
              </div>
            </section>
            <aside className="space-y-4">
              {recent && <section className="rounded-2xl bg-brand-green-900 p-5 text-white">
                <div className="flex items-center gap-2"><MapPin size={18}/><h2 className="font-bold text-lg">Last pickup address</h2></div>
                <p className="my-4 break-words text-sm leading-relaxed text-brand-green-50">{fullAddress(recent)}</p>
                <button onClick={() => start()} className={secondary + " w-full"}>Use this address <ArrowUpRight size={16}/></button>
              </section>}
              <section className={card + " divide-y divide-gray-100 px-5"}>
                <Link to="/rates" className="flex items-center gap-3 py-5 text-sm font-bold hover:text-brand-green-700"><Tag size={19}/> Scrap rates <ArrowUpRight className="ml-auto" size={16}/></Link>
                <Link to="/book" className="flex items-center gap-3 py-5 text-sm font-bold hover:text-brand-green-700"><Package size={19}/> Estimate payout <ArrowUpRight className="ml-auto" size={16}/></Link>
                <div className="py-4">
                  <h2 className="flex items-center gap-3 text-sm font-bold"><CircleHelp size={19}/> Need help?</h2>
                  <div className="mt-2 flex gap-5">
                    <a className={action} href={`tel:+${support}`}><Phone size={16}/> Call</a>
                    <a className={action} href={`https://wa.me/${support}`} target="_blank" rel="noreferrer"><MessageCircle size={16}/> WhatsApp</a>
                  </div>
                </div>
              </section>
            </aside>
          </div>
        </>}
        <div hidden={page !== "new"} className="mx-auto max-w-2xl">
          {page === "new" && <BookingForm {...props} previous={repeat || recent} repeat={!!repeat}
            onCreated={id => { changeList(false); setExpanded(id); go("pickups"); }} />}
        </div>
        {page === "alerts" && <section className={card + " max-w-2xl divide-y divide-gray-100 px-5"}>
          <h1 className="py-5 text-2xl font-bold">Notifications</h1>
          {!alerts.length && <p className="py-6 text-gray-600">No notifications yet.</p>}
          {alerts.map(n => <article key={n.id} className="py-4">
            <h2 className="font-bold">{n.title}</h2>
            <p className="mt-1 text-sm text-gray-700">{n.message}</p>
            <div className="mt-2 flex justify-between items-center text-xs text-gray-500">
              {date(n.created_at)}
              {!n.is_read && <button className={action} onClick={() => props.onMarkNotificationRead(n.id)}>Mark as read</button>}
            </div>
          </article>)}
        </section>}
        {page === "profile" && <Account {...props}/>}
      </main>
    </div>
  );
}

function Account({ profile, onUpdateProfile, onLogout }: CustomerDashboardProps) {
  const [profileName, setProfileName] = useState(profile.full_name);
  const [profilePhone, setProfilePhone] = useState(profile.phone);
  const [profileMessage, setProfileMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [updating, setUpdating] = useState(false);
  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim()) {
      setProfileMessage({ type: "error", text: "Full name cannot be blank." });
      return;
    }
    if (updating) return;
    if (!/^[6-9]\d{9}$/.test(profilePhone.trim())) {
      setProfileMessage({ type: "error", text: "Enter a valid 10-digit Indian mobile number." });
      return;
    }

    setUpdating(true);
    setProfileMessage(null);
    const saved = await onUpdateProfile(profileName.trim(), profilePhone.trim()).finally(() => setUpdating(false));
    if (saved) {
      setProfileName(profileName.trim());
      setProfilePhone(profilePhone.trim());
    }
    setProfileMessage(saved
      ? { type: "success", text: "Profile saved." }
      : { type: "error", text: "Could not save your profile. Please try again." });
  };
  return <section className={card + " max-w-lg p-5 sm:p-7"}>
    <h1 className="text-2xl font-bold">My profile</h1>
    <p className="mt-1 break-words text-sm text-gray-600">{profile.email}</p>
    <form onSubmit={handleProfileSubmit} className="mt-6 space-y-5" onChange={() => setProfileMessage(null)}>
      <label className="block text-sm font-bold">Full name
        <input className={field + " mt-2"} required value={profileName} disabled={updating} onChange={e => setProfileName(e.target.value)}/>
      </label>
      <label className="block text-sm font-bold">Mobile number (+91)
        <input className={field + " mt-2"} type="tel" maxLength={10} required value={profilePhone} disabled={updating} onChange={e => setProfilePhone(e.target.value.replace(/\D/g, ""))}/>
      </label>
      {profileMessage && <p role="status" className={profileMessage.type === "error" ? "text-red-700" : "text-brand-green-800"}>{profileMessage.text}</p>}
      <div className="flex flex-wrap justify-between gap-3">
        <button className={primary} disabled={updating}>{updating ? "Saving..." : "Save changes"}</button>
        <button type="button" onClick={onLogout} className={button + " text-red-700"}><LogOut size={16}/> Log out</button>
      </div>
    </form>
  </section>;
}

function BookingForm({ previous: initial, repeat, categories, profile, onCreateRequest, onCreated }: CustomerDashboardProps & {
  previous?: PickupRequest;
  repeat: boolean;
  onCreated: (id: string) => void;
}) {
  const [previous] = useState(initial);
  const [category, setCategory] = useState(repeat && categories.some(c => c.id === previous?.category_id) ? previous!.category_id : "");
  const [description, setDescription] = useState(repeat ? previous?.description || "" : "");
  const [images, setImages] = useState<string[]>([]);
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string,string>>({});
  const [photoError, setPhotoError] = useState("");
  const location = usePickupLocation();
  const saved = previous && validPoint(previous) && previous.address && previous.city && previous.state && /^[1-9]\d{5}$/.test(previous.pincode) ? previous : null;
  const [reuse, setReuse] = useState(!!saved);
  const [confirmed, setConfirmed] = useState(false);

  async function addImages(files: File[]) {
    setPhotoError("");
    if (files.length + images.length > 5 || files.some(file => !file.type.startsWith("image/"))) {
      setPhotoError("Choose up to five image files.");
      return;
    }
    setReading(true);
    try {
      const urls = await Promise.all(files.map(file => new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      })));
      setImages(prev => [...prev, ...urls]);
    } catch {
      setPhotoError("Could not load the photos. Try again.");
    } finally { setReading(false); }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (saving || reading) return;
    const address = reuse && saved ? {
      address: saved.address, city: saved.city, state: saved.state, pincode: saved.pincode,
      latitude: saved.latitude, longitude: saved.longitude,
    } : { ...location.payload, ...location.pin };
    if (reuse && saved ? !confirmed : Object.keys(location.errors).length) {
      setErrors(reuse && saved ? { confirm: "Confirm the address and pin before booking." } : location.errors);
      return;
    }
    setSaving(true);
    try {
      const created = await onCreateRequest({
        ...address, category_id: category, description: description.trim(), image_urls: images, status: "pending"
      });
      if (created) onCreated(created.id);
      else setErrors({ save: "Couldn't save this pickup. Please try again." });
    } finally { setSaving(false); }
  }

  return <form onSubmit={submit} className={card + " p-4 sm:p-7"}>
    <h1 className="text-2xl font-bold">{repeat ? "Book again" : "New pickup"}</h1>
    <p className="mt-2 text-sm text-gray-600">Pickup contact · {profile.full_name} · {profile.phone}</p>
    <fieldset disabled={saving} className="mt-6 min-w-0 space-y-5">
      <label className="block text-sm font-bold">Scrap category
        <select className={field + " mt-2"} required value={category} onChange={e => setCategory(e.target.value)}>
          <option value="">Choose a category</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.category_name}</option>)}
        </select>
      </label>
      <label className="block text-sm font-bold">Items and approximate quantity
        <textarea rows={3} className={field + " mt-2"} required maxLength={500} value={description}
          placeholder="E.g. 10 kg of newspapers" onChange={e => setDescription(e.target.value)}/>
      </label>
      <div className="flex flex-wrap items-center gap-2">
        {images.map((src,i) => <button type="button" key={i} aria-label={`Remove photo ${i+1}`} onClick={() => setImages(prev => prev.filter((_,j) => i !== j))} className="relative">
          <img src={src} alt="" className="size-16 rounded-lg object-cover"/><X size={18} className="absolute top-0 right-0 rounded-full bg-white"/>
        </button>)}
        <label className={secondary + " relative overflow-hidden focus-within:ring-2"}>
          <Camera size={17}/> {reading ? "Loading..." : "Add photos (" + images.length + "/5)"}
          <input type="file" multiple accept="image/*" disabled={reading || images.length === 5} className="absolute inset-0 opacity-0 cursor-pointer"
            onChange={e => { void addImages(Array.from(e.target.files || [])); e.target.value = ""; }}/>
        </label>
      </div>
      {photoError && <p role="alert" className="text-sm text-red-700">{photoError}</p>}
      {saved && <div className={card + " p-4 text-sm"}>
        <h2 className="font-bold text-lg">Previous pickup address</h2>
        <p className="mt-2 break-words">{fullAddress(saved)}</p>
        <div className="flex flex-wrap justify-between gap-2">
          <a className={action} href={mapLink(saved)} target="_blank" rel="noreferrer">Check pin <ArrowUpRight size={15}/></a>
          <button className={action} type="button" onClick={() => { setReuse(!reuse); setConfirmed(false); setErrors({}); }}>
            {reuse ? "Change address" : "Use previous address"}
          </button>
        </div>
        {reuse && <label className="mt-2 flex items-center gap-2">
          <input type="checkbox" className="size-4 accent-brand-green-700" checked={confirmed} onChange={e => setConfirmed(e.target.checked)}/>
          This address and pin are correct
        </label>}
        {errors.confirm && !confirmed && <p role="alert" className="mt-2 text-red-700">{errors.confirm}</p>}
      </div>}
      {(!reuse || !saved) && <PickupLocation {...location} formErrors={errors}/>}
      {errors.save && <p role="alert" className="text-red-700">{errors.save}</p>}
      <button disabled={reading || saving || !description.trim()} className={primary + " w-full"}>{saving ? "Saving..." : "Schedule pickup"}</button>
    </fieldset>
  </form>;
}
