import React, { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { supabase } from "../lib/supabase";
import type { PickupRequest } from "../types";

const configured = import.meta.env.VITE_WHATSAPP_NUMBER || "";
export const whatsappEnabled = import.meta.env.VITE_WHATSAPP_AUTOMATION === "true" && /^[1-9]\d{7,14}$/.test(configured);

export function WhatsAppOptIn({ pickup }: { pickup?: string }) {
  if (!whatsappEnabled) return null;
  const command = pickup ? "START " + pickup : "START";
  return <div className="my-3 rounded-xl border border-brand-green-200 bg-brand-green-50 p-3 text-left text-sm text-brand-green-900">
    <a href={"https://wa.me/" + configured + "?text=" + encodeURIComponent(command)}
      target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 font-bold underline">
      <MessageCircle size={16}/> Enable WhatsApp {pickup ? "pickup updates" : "assignment alerts"}
    </a>
    <p className="mt-1 text-xs">Send the prefilled message from your registered number to receive Wastedge pickup updates and receipts on WhatsApp. Send STOP to unsubscribe.</p>
  </div>;
}

interface Delivery {
  kind: string; state: string; created_at: string; collector: boolean; error: string | null; opted: boolean;
}
interface Report {
  jobs: Delivery[];
  receipt: null | { quantity: string; unit: string; rate: string; total: string; method: string };
}

async function request(id: string, body?: Record<string, FormDataEntryValue>) {
  const token = (await supabase.auth.getSession()).data.session?.access_token;
  if (!token) throw new Error("Sign in again.");
  const response = await fetch("/api/whatsapp/admin/" + encodeURIComponent(id) + (body ? "/receipt" : ""), {
    method: body ? "POST" : "GET",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) {
    throw new Error(response.status === 409 ? "Check the payment details and whether a receipt already exists." : "WhatsApp service unavailable.");
  }
  return response.json();
}

export function WhatsAppReport({ pickup }: { pickup: PickupRequest }) {
  const [report, setReport] = useState<Report | null>(null);
  const [offline, setOffline] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [revision, refresh] = useState(0);
  useEffect(() => {
    if (!whatsappEnabled) return;
    let stopped = false;
    let timer: number;
    async function load() {
      try {
        const data = await request(pickup.id);
        if (!stopped) { setReport(data); setOffline(false); }
      } catch { if (!stopped) setOffline(true); }
      if (!stopped) timer = window.setTimeout(load, 8000);
    }
    void load();
    return () => { stopped = true; window.clearTimeout(timer); };
  }, [pickup.id, revision]);
  if (!whatsappEnabled) return null;

  async function issue(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const details = Object.fromEntries(new FormData(e.currentTarget));
    const total = Number(details.quantity) * Number(details.rate);
    if (saving || !window.confirm("Confirm INR " + total.toFixed(2) + " was paid by " + details.method + " for " + pickup.id + "? Only one receipt can be issued.")) return;
    setSaving(true);
    setError("");
    try {
      await request(pickup.id, details);
      setReport(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not issue receipt.");
    } finally { setSaving(false); refresh(v => v + 1); }
  }

  return <section className="space-y-3 rounded-xl bg-gray-50 p-4 text-xs text-gray-800">
    <h3 className="font-bold text-sm">WhatsApp delivery history</h3>
    {offline && <p role="alert">Cannot refresh WhatsApp history. Check the API connection.</p>}
    {!report && !offline && <p>Loading messages...</p>}
    {report?.jobs.length === 0 && <p>No messages recorded.</p>}
    <ul className="max-h-48 overflow-y-auto divide-y divide-gray-200">
      {report?.jobs.map((job,i) => <li key={i} className="py-2">
        <div className="flex flex-wrap justify-between gap-1">
          <span>{job.collector ? "Collector" : "Customer"} / {job.kind.replaceAll("_"," ")}</span>
          <strong>{job.state.replaceAll("_"," ")} {job.error}</strong>
        </div>
        <span>{new Date(job.created_at).toLocaleString("en-IN")}{!job.opted && " - opt-in required"}</span>
      </li>)}
    </ul>
    {report?.receipt && <p className="font-bold">Receipt issued for {report.receipt.quantity} {report.receipt.unit} at INR {report.receipt.rate} each. Paid INR {report.receipt.total} by {report.receipt.method}.</p>}
    {report && !report.receipt && pickup.status==="completed" && <form onSubmit={issue} className="grid grid-cols-2 gap-2">
      <h4 className="col-span-2 font-bold">Record a payment already made</h4>
      <label>Quantity<input name="quantity" required type="number" min="0.001" step="0.001" className="w-full rounded border p-2"/></label>
      <label>Unit<select name="unit" className="w-full rounded border p-2"><option>kg</option><option>pcs</option></select></label>
      <label>Rate per unit (INR)<input name="rate" required type="number" min="0.01" step="0.01" className="w-full rounded border p-2"/></label>
      <label>Payment method<select name="method" className="w-full rounded border p-2"><option>Cash</option><option>UPI</option><option>Bank</option></select></label>
      <p className="col-span-2">Records a receipt only. No money is transferred. Delivery requires WhatsApp opt-in.</p>
      <button disabled={saving || offline} className="col-span-2 bg-brand-green-700 text-white font-bold rounded-lg p-3 disabled:opacity-50">Issue receipt</button>
    </form>}
    {error && <p role="alert" className="text-red-700">{error}</p>}
  </section>;
}
