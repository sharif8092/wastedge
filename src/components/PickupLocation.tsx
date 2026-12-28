import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { LocateFixed } from "lucide-react";
import { mapLink, parsePoint, validPoint, type PickupPoint } from "../lib/pickupLocation";


const empty = { house: "", building: "", street: "", locality: "", landmark: "", city: "", state: "", pincode: "" };
type Address = typeof empty;
const inputs: [keyof Address, string, string][] = [
  ["house", "House / flat no. & floor", "B-204, 2nd floor"],
  ["building", "Building / society", "Green Apartments"],
  ["street", "Street / road", "Main Road, Lane 4"],
  ["locality", "Area / sector / village", "Sector 12"],
  ["landmark", "Nearby landmark (optional)", "Opposite Gate 2"],
  ["city", "City / town", "Noida"],
  ["state", "State / union territory", "Uttar Pradesh"],
  ["pincode", "PIN code", "201301"],
];

export function usePickupLocation() {
  const [pin, setPin] = useState<PickupPoint | null>(null);
  const [manual, setManual] = useState<Partial<Address>>({});
  const [suggested, suggest] = useState<Address>(empty);
  const fields = { ...suggested, ...manual };
  const { house, building, street, locality, landmark, city, state, pincode } = fields;
  const line = [house, building, street, locality, landmark].map(v => v.trim()).filter(Boolean).join(", ");
  const address = [line, city.trim(), state.trim(), pincode].filter(Boolean).join(", ");
  const errors: Record<string, string> = {};
  if (!street.trim() && !locality.trim()) errors.street = "Enter a street, locality or village.";
  if (!city.trim()) errors.city = "Enter your city or town.";
  if (!state.trim()) errors.state = "Enter your state.";
  if (!/^[1-9]\d{5}$/.test(pincode)) errors.pincode = "Enter a valid 6-digit PIN code.";
  if (!pin) errors.location = "Select and confirm the pickup entrance.";
  function change(key: keyof Address, value: string) {
    setManual(prev => ({ ...prev, [key]: value }));
    setPin(null);
  }
  function reset() {
    setManual({});
    suggest(empty);
    setPin(null);
  }
  return { address, fields, change, suggest, errors, pin, setPin, reset,
    payload: { address: line, city: city.trim(), state: state.trim(), pincode } };
}

type Props = ReturnType<typeof usePickupLocation> & { formErrors: Record<string, string> };

export function PickupLocation({ pin, setPin, address, fields, change, suggest, formErrors, errors }: Props) {
  const error = formErrors.location;
  const [lookingUp, setLookingUp] = useState(false);
  const [lookup, setLookup] = useState("");
  const pending = useRef<AbortController | null>(null);

  async function fillAddress(point: PickupPoint) {
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    setLookingUp(true);
    const timer = window.setTimeout(() => controller.abort(), 9000);
    setLookup("Finding the address near the pin?");
    suggest(empty);
    try {
      const params = new URLSearchParams({
        lat: point.latitude.toFixed(5), lon: point.longitude.toFixed(5), lang: "en", limit: "1", radius: "0.2"
      });
      const response = await fetch("https://photon.komoot.io/reverse?" + params, { signal: controller.signal });
      if (!response.ok) throw new Error();
      const p = (await response.json()).features?.[0]?.properties;
      if (pending.current !== controller) return;
      if (!p || (p.countrycode && p.countrycode.toUpperCase() !== "IN")) throw new Error();
      suggest({
        ...empty,
        house: p.housenumber || "",
        street: p.street || (p.osm_key === "highway" ? p.name : "") || "",
        building: p.osm_key === "building" ? p.name || "" : "",
        locality: p.locality || p.district || p.suburb || "",
        city: p.city || p.town || p.village || p.county || "",
        state: p.state || "",
        pincode: /^\d{6}$/.test(p.postcode) ? String(p.postcode) : "",
      });
      setLookup("Check the suggested address and add your house or flat number. Your edits are kept.");
    } catch {
      if (pending.current === controller) setLookup("Pin selected. Address lookup unavailable. Fill in your details below.");
    } finally {
      window.clearTimeout(timer);
      if (pending.current === controller) {
        pending.current = null;
        setLookingUp(false);
      }
    }
  }

  function stopLookup() {
    pending.current?.abort();
    pending.current = null;
    setLookingUp(false);
    setLookup("");
  }

  const container = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const generation = useRef(0);
  const [point, setPoint] = useState<PickupPoint | null>(pin);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [coordinates, setCoordinates] = useState("");
  const [tileError, setTileError] = useState(false);

  function place(next: PickupPoint, hint = "") {
    generation.current++;
    setBusy(false);
    setPin(null);
    if (!validPoint(next)) {
      setPoint(null);
      setMessage("Invalid location. Select a point on the map.");
      return;
    }
    setPoint(next);
    void fillAddress(next);
    setMessage(hint);
    const view = map.current;
    view?.setView([next.latitude, next.longitude], Math.max(18, view.getZoom()), { animate: false });
  }

  useEffect(() => {
    const view = L.map(container.current!, { scrollWheelZoom: false, maxZoom: 19 })
      .setView(pin ? [pin.latitude, pin.longitude] : [28.61, 77.21], pin ? 18 : 10);
    map.current = view;
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).on("tileerror", () => setTileError(true)).addTo(view);
    view.on("click", ({ latlng }) => {
      if (view.getZoom() < 16) {
        view.setView(latlng, view.getZoom() + 3);
        setMessage("Zoom in and tap the building entrance to place the pin.");
        return;
      }
      place({ latitude: latlng.lat, longitude: latlng.wrap().lng });
    });
    const observer = new ResizeObserver(() => view.invalidateSize());
    observer.observe(container.current!);
    return () => {
      generation.current++;
      pending.current?.abort();
      pending.current = null;
      observer.disconnect();
      view.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    if (!map.current || !point) return;
    const marker = L.marker([point.latitude, point.longitude], {
      draggable: true, title: "Pickup entrance",
      icon: L.divIcon({
        className: "", iconSize: [28, 28], iconAnchor: [14, 28],
        html: '<div style="width:26px;height:26px;border-radius:50% 50% 50% 0;background:#dc2626;border:3px solid white;box-shadow:0 1px 5px #555;transform:rotate(-45deg)"></div>',
      }),
    }).addTo(map.current);
    marker.on("dragend", () => {
      const { lat, lng } = marker.getLatLng().wrap();
      place({ latitude: lat, longitude: lng });
    });
    return () => { marker.remove(); };
  }, [point]);

  function locate() {
    if (window.isSecureContext === false) {
      setMessage("GPS needs HTTPS. Open this page over HTTPS or use the map below.");
      return;
    }
    if (!navigator.geolocation) {
      setMessage("GPS unavailable. Open this page in Chrome or Safari, or select the entrance on the map.");
      return;
    }
    const token = ++generation.current;
    stopLookup();
    setPin(null);
    setPoint(null);
    setBusy(true);
    setMessage("Getting your current location?");
    function attempt(precise: boolean) {
      function fail(code: number) {
        if (token !== generation.current) return;
        if (precise && code !== 1) {
          setMessage("Trying network location. Check the pin before confirming.");
          attempt(false);
          return;
        }
        setBusy(false);
        setMessage(code === 1
          ? "Location blocked. In browser site settings allow Location, enable device location, then retry."
          : "Location unavailable. Turn on device location and precise access, retry outdoors or tap the map.");
      }
      try {
        navigator.geolocation.getCurrentPosition(({ coords }) => {
          if (token !== generation.current) return;
          if (!validPoint(coords)) return fail(2);
          place({ latitude: coords.latitude, longitude: coords.longitude },
            `Location accuracy about ${Math.ceil(coords.accuracy)} m. Check the entrance before confirming.`);
        }, error => fail(error.code), { enableHighAccuracy: precise, maximumAge: 0, timeout: precise ? 12000 : 8000 });
      } catch {
        fail(1);
      }
    }
    attempt(true);
  }

  return (
    <section className="mt-4 space-y-3 rounded-2xl border border-gray-200 bg-white p-4 text-left text-xs text-gray-700">
      <h3 className="font-bold text-sm text-gray-900">Pickup entrance</h3>
      <p>At the pickup address? Use GPS. Booking from elsewhere? Zoom in and tap the entrance, or paste coordinates. Drag the pin to adjust.</p>
      <button type="button" onClick={locate} disabled={busy}
        className="flex items-center justify-center gap-2 w-full rounded-xl py-3 bg-brand-green-50 text-brand-green-800 font-bold border border-brand-green-200">
        <LocateFixed size={16} /> {busy ? "Locating…" : "Use my current location"}
      </button>
      <p className="text-[11px]">Selecting a point shares its coordinates with Photon (OpenStreetMap) for address suggestions.</p>
      {message && <p role="status" className="font-semibold">{message}</p>}
      {lookup && <p role="status">{lookup}</p>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {inputs.map(([key, label, placeholder]) => (
          <label key={key} className="block font-semibold">
            {label}
            <input type="text" name={key} value={fields[key]} placeholder={placeholder}
              inputMode={key === "pincode" ? "numeric" : "text"}
              onChange={e => change(key, key === "pincode" ? e.target.value.replace(/\D/g, "").slice(0, 6) : e.target.value)}
              className="block mt-1 w-full rounded-xl border border-gray-300 bg-gray-50 p-3 text-sm text-gray-900 font-normal" />
            {formErrors[key] && errors[key] && <span className="text-red-700">{errors[key]}</span>}
          </label>
        ))}
      </div>
      <div ref={container} aria-label="Pickup map" className="relative isolate h-64 rounded-xl overflow-hidden" />
      {tileError && <p>Some map tiles could not load. Verify your pin in Google Maps below.</p>}
      <a className="block text-brand-green-800 underline" target="_blank" rel="noreferrer"
        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address + ", India")}`}>
        Find the typed address in Google Maps
      </a>
      <details>
        <summary className="cursor-pointer font-semibold">Paste coordinates from Google Maps</summary>
        <p className="mt-2">Long-press the entrance on your phone or right-click it on desktop. Copy the latitude and longitude here.</p>
        <div className="flex gap-2 mt-2">
          <input aria-label="Latitude, longitude" placeholder="28.61234, 77.21234" value={coordinates}
            onChange={e => { stopLookup(); setCoordinates(e.target.value); setPin(null); setPoint(null); generation.current++; setBusy(false); }} className="min-w-0 flex-1 border rounded-lg p-2" />
          <button type="button" className="font-bold px-2" onClick={() => {
            const parsed = parsePoint(coordinates);
            if (parsed) place(parsed);
            else setMessage("Enter latitude and longitude separated by a comma.");
          }}>Set pin</button>
        </div>
      </details>

      {point && <>
        <a className="block underline text-brand-green-800" href={mapLink(point)} target="_blank" rel="noreferrer">
          Check pin in Google Maps ({point.latitude.toFixed(6)}, {point.longitude.toFixed(6)})
        </a>
        <p className="break-words">{address}</p>
        <button type="button" disabled={busy || !!pin || lookingUp} onClick={() => { stopLookup(); setPin(point); }}
          className="w-full rounded-xl py-3 bg-brand-green-700 font-bold text-white disabled:bg-brand-green-100 disabled:text-brand-green-900">
          {pin ? "✓ Pickup pin confirmed" : "Confirm pickup pin"}
        </button>
      </>}
      {!pin && error && <p role="alert" className="text-red-700">{error}</p>}
    </section>
  );
}
