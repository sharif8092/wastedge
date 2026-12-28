import React, { useState, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  User,
  Phone,
  Camera,
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  AlertCircle,
  Info,
  Clock,
  MessageCircle,
  MapPin,
} from "lucide-react";
import { Profile, PickupRequest } from "../../types";
import { SEED_CATEGORIES, INDIAN_STATES, SCRAP_OBJECTS } from "../../data";
import { usePageMeta } from "../../hooks/usePageMeta";
import { ScrollReveal } from "../motion/ScrollReveal";

function getCategoryImage(catId: string): string {
  switch (catId) {
    case "cat-4":
      return "/rates/split_ac.png";
    case "cat-5":
      return "/rates/fridge_double.png";
    case "cat-3":
      return "/rates/copper.svg";
    case "cat-2":
      return "/rates/newspaper.png";
    case "cat-1":
      return "/rates/plastic.svg";
    case "cat-6":
      return "/rates/office_paper.png";
    case "cat-7":
      return "/rates/motor_fan.svg";
    case "cat-8":
      return "/illustrations/construction-waste-3d.svg";
    default:
      return "/logo-icon.png";
  }
}

interface BookPageProps {
  activeUser: Profile | null;
  db: { profiles: Profile[]; requests: PickupRequest[]; vendors: any[] };
  onInstantDirectBooking: (reqData: any) => Promise<boolean>;
  onRegisterCustomerDirect?: (name: string, email: string, phone: string) => Promise<Profile | null>;
}

interface BookedReceipt {
  id: string;
  itemName: string;
  weight: number;
  unit: string;
  payout: number;
  addressStr: string;
  imagesCount: number;
  customerName: string;
  customerPhone: string;
  isGuestEnquiry: boolean;
  items: { name: string; weight: number; unit: string; rate: number }[];
}

export function BookPage({ activeUser, onInstantDirectBooking }: BookPageProps) {
  usePageMeta(
    "Book Doorstep Pickup | Wastedge Global Solutions PVT. LTD.",
    "Calculate your scrap payout and schedule a free doorstep pickup across Delhi NCR with Wastedge Global Solutions PVT. LTD.",
    "/book"
  );

  const [bookCategory, setBookCategory] = useState<string>("cat-4");
  const [basketItems, setBasketItems] = useState<{ id: string; weight: number }[]>([
    { id: "appliances_ac", weight: 1 },
  ]);
  const [bookAddress, setBookAddress] = useState<string>("");
  const [bookState, setBookState] = useState<string>("Delhi");
  const [bookCity, setBookCity] = useState<string>("New Delhi");
  const [bookPincode, setBookPincode] = useState<string>("");
  const [bookLatitude, setBookLatitude] = useState<number | null>(null);
  const [bookLongitude, setBookLongitude] = useState<number | null>(null);
  const [locationStatus, setLocationStatus] = useState("");
  const [bookDescription, setBookDescription] = useState<string>("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [showAuthOverlay, setShowAuthOverlay] = useState<boolean>(false);
  const [showOptionalPhotoStep, setShowOptionalPhotoStep] = useState<boolean>(false);
  const [bookedReceipt, setBookedReceipt] = useState<BookedReceipt | null>(null);
  const [postAuthImages, setPostAuthImages] = useState<string[]>([]);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [authFormName, setAuthFormName] = useState<string>("");
  const [authFormPhone, setAuthFormPhone] = useState<string>("");
  const [authFormError, setAuthFormError] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleToggleBasketItem = (itemId: string) => {
    const exists = basketItems.find((item) => item.id === itemId);
    if (exists) {
      setBasketItems((prev) => prev.filter((item) => item.id !== itemId));
    } else {
      const itemObj = SCRAP_OBJECTS.find((o) => o.id === itemId);
      const defaultWeight = itemObj?.unit === "kg" ? 10 : 1;
      setBasketItems((prev) => [...prev, { id: itemId, weight: defaultWeight }]);
    }
  };

  const handleUpdateBasketItemWeight = (itemId: string, newWeight: number) => {
    setBasketItems((prev) =>
      prev.map((item) => {
        if (item.id === itemId) return { ...item, weight: Math.max(1, newWeight) };
        return item;
      })
    );
  };

  const calculatedPayout = basketItems.reduce((acc, item) => {
    const obj = SCRAP_OBJECTS.find((o) => o.id === item.id);
    return acc + (obj ? obj.rate * item.weight : 0);
  }, 0);

  const captureCurrentLocation = (): Promise<boolean> => {
    if (!navigator.geolocation) {
      setLocationStatus("GPS location is not supported by this browser.");
      return Promise.resolve(false);
    }
    setLocationStatus("Getting exact GPS location...");
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setBookLatitude(position.coords.latitude);
          setBookLongitude(position.coords.longitude);
          setLocationStatus("Exact pickup location captured.");
          resolve(true);
        },
        (error) => {
          setLocationStatus(
            error.code === error.PERMISSION_DENIED
              ? "Location permission denied. Please allow GPS access."
              : "Could not get exact location. Please try again."
          );
          resolve(false);
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
      );
    });
  };

  const handleProceedBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (basketItems.length === 0) {
      errors.basket = "Please add at least one scrap item to your basket.";
    }
    if (!bookAddress.trim() || bookAddress.trim().length < 5) {
      errors.address = "Please enter your complete street or house address.";
    }
    if (!/^\d{6}$/.test(bookPincode.trim())) {
      errors.pincode = "Enter a valid 6-digit PIN code.";
    }
    if (!bookCity.trim()) {
      errors.city = "City is required.";
    }
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    if (bookLatitude === null || bookLongitude === null) {
      const captured = await captureCurrentLocation();
      if (!captured) {
        setFormErrors((prev) => ({
          ...prev,
          location: "Allow current location access so the collector can reach the exact pickup point.",
        }));
        return;
      }
    }
    setFormErrors({});
    if (activeUser) {
      setShowOptionalPhotoStep(true);
    } else {
      setShowAuthOverlay(true);
    }
  };

  const handleCaptureLocation = () => {
    void captureCurrentLocation();
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthFormError("");
    if (!authFormName.trim() || authFormName.trim().length < 2) {
      setAuthFormError("Please enter your full name.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(authFormPhone.trim())) {
      setAuthFormError("Enter a valid 10-digit Indian mobile number.");
      return;
    }
    setShowAuthOverlay(false);
    setShowOptionalPhotoStep(true);
  };

  const handleFinalBookingSubmit = async (skipPhotos = false) => {
    const imagesToUse = skipPhotos ? [] : postAuthImages;
    const basketDesc = basketItems
      .map((item) => {
        const obj = SCRAP_OBJECTS.find((o) => o.id === item.id);
        return obj ? `${item.weight}${obj.unit} of ${obj.name}` : "";
      })
      .filter(Boolean)
      .join(", ");

    setIsSubmitting(true);
    try {
      const requestPayload = {
        category_id: bookCategory,
        description: bookDescription.trim() || `Multi-item Basket: ${basketDesc}`,
        address: bookAddress.trim(),
        city: bookCity.trim(),
        state: bookState,
        pincode: bookPincode.trim(),
        latitude: bookLatitude,
        longitude: bookLongitude,
        image_urls: imagesToUse,
        status: "pending" as const,
        guest_name: activeUser?.full_name || authFormName.trim(),
        guest_phone: activeUser?.phone || authFormPhone.trim(),
      };
      const persistedToAccount = await onInstantDirectBooking(requestPayload);

      const firstObj = basketItems.length > 0 ? SCRAP_OBJECTS.find((o) => o.id === basketItems[0].id) : null;
      const ticketId = `REQ-${Date.now().toString(36).toUpperCase().slice(-6)}`;
      setBookedReceipt({
        id: ticketId,
        itemName: basketItems.length === 1 && firstObj ? firstObj.name : `${basketItems.length} items`,
        weight: basketItems.reduce((sum, item) => sum + item.weight, 0),
        unit: basketItems.length === 1 && firstObj ? firstObj.unit : "Mixed",
        payout: calculatedPayout,
        addressStr: `${bookAddress.trim()}, ${bookCity.trim()}, ${bookState} - ${bookPincode.trim()}`,
        imagesCount: imagesToUse.length,
        customerName: activeUser?.full_name || authFormName.trim(),
        customerPhone: activeUser?.phone || authFormPhone.trim(),
        isGuestEnquiry: !persistedToAccount,
        items: basketItems.map((item) => {
          const obj = SCRAP_OBJECTS.find((o) => o.id === item.id) || SCRAP_OBJECTS[0];
          return { name: obj.name, weight: item.weight, unit: obj.unit, rate: obj.rate };
        }),
      });
      setShowOptionalPhotoStep(false);
      setBookAddress("");
      setBookPincode("");
      setBookDescription("");
      setPostAuthImages([]);
    } finally {
      setIsSubmitting(false);
    }
  };

  const appendUploadedFiles = (files: FileList) => {
    const fileArray = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (fileArray.length + postAuthImages.length > 5) {
      setAuthFormError("Maximum 5 images allowed.");
      return;
    }
    fileArray.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result) setPostAuthImages((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const buildWhatsAppUrl = (receipt: BookedReceipt) => {
    const itemSummary = receipt.items
      .map((i) => `• ${i.name} (${i.weight}${i.unit} @ ₹${i.rate})`)
      .join("\n");
    const msg = `Hello Wastedge Global Solutions,\nI would like to confirm my scrap pickup (${receipt.id}).\nName: ${receipt.customerName}\nPhone: +91 ${receipt.customerPhone}\nAddress: ${receipt.addressStr}\nItems:\n${itemSummary}\nEstimated Payout: ₹${receipt.payout.toLocaleString("en-IN")}`;
    return `https://wa.me/919650466229?text=${encodeURIComponent(msg)}`;
  };

  return (
    <main id="main-content" className="bg-white font-sans min-h-screen text-gray-900">
      {/* Editorial Header Banner */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-gray-200 bg-eco-grid">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-end animate-fade-in-up">
          <div className="lg:col-span-8">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-green-700 mb-3">
              Instant Estimate &amp; Dispatch • Delhi NCR
            </p>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 font-display tracking-[-0.03em] leading-[1.06]">
              Schedule Your <span className="text-brand-green-700">Doorstep Pickup</span>
            </h1>
            <p className="text-gray-600 mt-3 text-base sm:text-lg max-w-2xl">
              Add materials to estimate your payout, enter your pickup address, and confirm via WhatsApp or account dispatch.
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 text-xs font-mono text-gray-600">
              <span className="text-brand-green-700 font-bold block">HOURS: 8:30 AM – 7:30 PM</span>
              <span>Free doorstep digital weighing</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Booking Section */}
      <section id="booking" className="py-12 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          {bookedReceipt ? (
            /* Booking Confirmation Card */
            <div className="max-w-lg mx-auto bg-white border border-brand-green-300 rounded-2xl p-8 text-center shadow-lg animate-fade-in">
              <div className="w-16 h-16 bg-brand-green-50 border border-brand-green-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={32} className="text-brand-green-700" aria-hidden="true" />
              </div>
              <span className="inline-block bg-brand-green-50 border border-brand-green-200 text-brand-green-800 text-xs font-bold px-3 py-1 rounded-full mb-3">
                {bookedReceipt.isGuestEnquiry ? "Pickup Enquiry Ready" : "Pickup Scheduled"}
              </span>
              <h2 className="text-2xl font-extrabold text-gray-900 font-display">
                {bookedReceipt.isGuestEnquiry ? "Confirm Dispatch via WhatsApp or Call" : "Doorstep Ticket Confirmed"}
              </h2>
              <p className="text-gray-600 text-sm mt-1.5">
                {bookedReceipt.isGuestEnquiry
                  ? "Your estimate summary is ready. Tap WhatsApp below to send your pickup details straight to our dispatch team."
                  : "Your request has been logged. Our dispatch team is assigning a nearby collector."}
              </p>

              <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 mt-6 text-left space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 font-medium">Reference ID</span>
                  <span className="font-extrabold text-gray-900 font-mono">{bookedReceipt.id}</span>
                </div>
                <div className="flex justify-between text-sm border-t border-dashed border-gray-200 pt-2">
                  <span className="text-gray-500 font-medium">Contact</span>
                  <span className="font-semibold text-gray-800 font-mono">+91 {bookedReceipt.customerPhone}</span>
                </div>
                {bookedReceipt.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm border-t border-dashed border-gray-200 pt-2">
                    <span className="text-gray-700 truncate max-w-[210px]">{item.name}</span>
                    <span className="font-mono text-gray-700 text-xs">
                      {item.weight}
                      {item.unit} × ₹{item.rate}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between text-sm border-t border-dashed border-gray-200 pt-2">
                  <span className="text-gray-600 font-semibold">Estimated Payout</span>
                  <span className="font-extrabold text-brand-green-700 text-base font-mono">
                    ₹{bookedReceipt.payout.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="text-xs text-gray-500 border-t border-dashed border-gray-200 pt-2">
                  {bookedReceipt.addressStr}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2 text-xs font-bold">
                <div className="bg-brand-green-50 border border-brand-green-200 text-brand-green-800 rounded-xl p-2.5 flex items-center justify-center gap-1">
                  <CheckCircle2 size={13} aria-hidden="true" /> Booked
                </div>
                <div className="bg-gray-100 text-gray-600 rounded-xl p-2.5 flex items-center justify-center gap-1">
                  <Clock size={13} aria-hidden="true" /> Dispatch
                </div>
                <div className="bg-gray-100 text-gray-600 rounded-xl p-2.5 flex items-center justify-center gap-1">
                  ₹ Weigh &amp; Pay
                </div>
              </div>

              <div className="mt-6 space-y-2.5">
                <a
                  href={buildWhatsAppUrl(bookedReceipt)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 bg-brand-green-700 hover:bg-brand-green-800 text-white font-bold text-sm rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  <MessageCircle size={17} aria-hidden="true" />
                  <span>Send Pickup Details on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => setBookedReceipt(null)}
                  className="w-full py-3 bg-white border border-gray-300 text-gray-800 font-bold text-sm rounded-xl hover:bg-gray-50 transition-all cursor-pointer"
                >
                  Book Another Pickup
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: Category + Items + Address */}
              <ScrollReveal className="lg:col-span-7 bg-white rounded-2xl border border-gray-200 p-6 md:p-8 shadow-xs">
                <h2 className="font-extrabold text-gray-900 text-lg mb-1 font-display">Step 1: Choose Scrap Category</h2>
                <p className="text-gray-500 text-xs mb-5">Select the category of material you want to sell</p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {SEED_CATEGORIES.map((cat) => {
                    const isSelected = bookCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setBookCategory(cat.id)}
                        className={`p-3.5 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center gap-2 ${
                          isSelected
                            ? "bg-brand-green-50 border-brand-green-500 ring-2 ring-brand-green-100 shadow-xs"
                            : "bg-gray-50 border-gray-200 hover:border-brand-green-300 hover:bg-brand-green-50/40"
                        }`}
                      >
                        <img
                          src={getCategoryImage(cat.id)}
                          alt=""
                          aria-hidden="true"
                          className="w-9 h-9 object-contain"
                        />
                        <span className={`text-[11px] font-bold leading-tight ${isSelected ? "text-brand-green-800" : "text-gray-700"}`}>
                          {cat.category_name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Step 2: Items */}
                <div className="mt-8">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs text-gray-600 font-extrabold uppercase tracking-wider">
                      Step 2: Add items to your pickup basket
                    </p>
                    <Link to="/rates" className="text-xs font-bold text-brand-green-700 hover:underline">
                      Full Rate Card
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {SCRAP_OBJECTS.filter((obj) => obj.category_id === bookCategory).map((obj) => {
                      const basketItem = basketItems.find((item) => item.id === obj.id);
                      const isSelectedObj = !!basketItem;
                      return (
                        <div
                          key={obj.id}
                          className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all ${
                            isSelectedObj
                              ? "bg-brand-green-50/80 border-brand-green-400 shadow-xs"
                              : "bg-white border-gray-200 hover:border-brand-green-300"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1 pr-2">
                            <div
                              className={`w-10 h-10 rounded-xl flex items-center justify-center p-1.5 shrink-0 ${
                                isSelectedObj ? "bg-white border border-brand-green-200" : "bg-gray-50 border border-gray-200"
                              }`}
                            >
                              <img src={obj.image} alt="" aria-hidden="true" className="w-full h-full object-contain" />
                            </div>
                            <div className="min-w-0">
                              <span className="text-xs font-bold text-gray-900 block truncate">{obj.name}</span>
                              <span className="text-[11px] text-brand-green-700 font-mono font-bold">
                                ₹{obj.rate}/{obj.unit}
                                {isSelectedObj && basketItem && (
                                  <span className="text-gray-500 font-sans ml-1.5">
                                    → ₹{(obj.rate * basketItem.weight).toLocaleString("en-IN")}
                                  </span>
                                )}
                              </span>
                            </div>
                          </div>
                          <div className="shrink-0">
                            {isSelectedObj && basketItem ? (
                              <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-xl p-0.5 shadow-xs">
                                <button
                                  type="button"
                                  aria-label={`Decrease ${obj.name} quantity`}
                                  onClick={() =>
                                    handleUpdateBasketItemWeight(obj.id, basketItem.weight - (obj.unit === "kg" ? 5 : 1))
                                  }
                                  className="p-1.5 text-gray-500 hover:text-brand-green-700 rounded-lg transition cursor-pointer"
                                >
                                  <Minus size={12} />
                                </button>
                                <div className="flex items-center gap-0.5 px-1 min-w-[40px] justify-center text-[11px] font-extrabold text-gray-900 font-mono">
                                  <span>{basketItem.weight}</span>
                                  <span className="text-[9px] text-gray-500">{obj.unit}</span>
                                </div>
                                <button
                                  type="button"
                                  aria-label={`Increase ${obj.name} quantity`}
                                  onClick={() =>
                                    handleUpdateBasketItemWeight(obj.id, basketItem.weight + (obj.unit === "kg" ? 5 : 1))
                                  }
                                  className="p-1.5 text-gray-500 hover:text-brand-green-700 rounded-lg transition cursor-pointer"
                                >
                                  <Plus size={12} />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Remove ${obj.name}`}
                                  onClick={() => handleToggleBasketItem(obj.id)}
                                  className="p-1.5 text-gray-400 hover:text-red-600 transition cursor-pointer"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleToggleBasketItem(obj.id)}
                                className="px-3 py-2 bg-brand-green-700 hover:bg-brand-green-800 text-white text-[11px] font-bold rounded-xl transition cursor-pointer flex items-center gap-1"
                              >
                                <Plus size={12} aria-hidden="true" /> Add
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {formErrors.basket && (
                    <p className="text-xs text-red-600 font-semibold mt-2 flex items-center gap-1.5">
                      <AlertCircle size={14} aria-hidden="true" /> {formErrors.basket}
                    </p>
                  )}
                </div>

                {/* Basket summary */}
                <div className="mt-6 bg-gray-50 border border-gray-200 rounded-2xl p-4">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-extrabold text-gray-800 uppercase tracking-wide flex items-center gap-1.5">
                      <ShoppingBag size={14} className="text-brand-green-700" aria-hidden="true" />
                      Active Basket ({basketItems.length} {basketItems.length === 1 ? "item" : "items"})
                    </span>
                  </div>
                  {basketItems.length === 0 ? (
                    <p className="text-gray-500 text-xs text-center py-4">No items added yet. Tap &quot;Add&quot; above.</p>
                  ) : (
                    <div className="space-y-2">
                      {basketItems.map((item) => {
                        const obj = SCRAP_OBJECTS.find((o) => o.id === item.id);
                        if (!obj) return null;
                        return (
                          <div
                            key={item.id}
                            className="flex items-center justify-between text-xs p-2.5 bg-white rounded-xl border border-gray-200/80"
                          >
                            <div className="flex items-center gap-2.5">
                              <img src={getCategoryImage(obj.category_id)} alt="" aria-hidden="true" className="w-6 h-6 object-contain" />
                              <div>
                                <span className="font-bold text-gray-800 block">{obj.name}</span>
                                <span className="text-gray-500 font-mono">
                                  {item.weight}
                                  {obj.unit} × ₹{obj.rate}
                                </span>
                              </div>
                            </div>
                            <span className="font-extrabold text-brand-green-700 font-mono">
                              ₹{(obj.rate * item.weight).toLocaleString("en-IN")}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Step 3: Address form */}
                <form id="booking-form" onSubmit={handleProceedBooking} className="mt-8 space-y-4" noValidate>
                  <div className="border-t border-gray-200 pt-6">
                    <h3 className="text-xs font-extrabold text-gray-600 uppercase tracking-wider mb-4">
                      Step 3: Your Pickup Address
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="book-address" className="block text-[11px] font-bold text-gray-600 uppercase tracking-wide mb-1.5">
                          Street Address
                        </label>
                        <input
                          id="book-address"
                          type="text"
                          placeholder="House/Flat no, Building, Area..."
                          value={bookAddress}
                          onChange={(e) => setBookAddress(e.target.value)}
                          className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400"
                        />
                        {formErrors.address && (
                          <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1">
                            <AlertCircle size={12} aria-hidden="true" /> {formErrors.address}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={handleCaptureLocation}
                        className="w-full mt-3 py-3 border border-brand-green-300 bg-brand-green-50 text-brand-green-800 font-bold text-xs rounded-xl hover:bg-brand-green-100 transition cursor-pointer flex items-center justify-center gap-2"
                      >
                        <MapPin size={15} aria-hidden="true" />
                        {bookLatitude !== null ? "Update Exact GPS Location" : "Capture Exact Pickup Location"}
                      </button>
                      {locationStatus && (
                        <p
                          role="status"
                          className={`text-[11px] mt-2 font-semibold ${
                            bookLatitude !== null ? "text-brand-green-700" : "text-gray-500"
                          }`}
                        >
                          {locationStatus}
                        </p>
                      )}
                      {formErrors.location && (
                        <p className="text-xs text-red-600 font-semibold mt-2 flex items-center gap-1">
                          <AlertCircle size={12} aria-hidden="true" /> {formErrors.location}
                        </p>
                      )}
                      <div>
                        <label htmlFor="book-pincode" className="block text-[11px] font-bold text-gray-600 uppercase tracking-wide mb-1.5">
                          PIN Code
                        </label>
                        <input
                          id="book-pincode"
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          placeholder="e.g. 110044"
                          value={bookPincode}
                          onChange={(e) => setBookPincode(e.target.value.replace(/\D/g, ""))}
                          className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm font-mono text-gray-900 placeholder:text-gray-400"
                        />
                        {formErrors.pincode && (
                          <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1">
                            <AlertCircle size={12} aria-hidden="true" /> {formErrors.pincode}
                          </p>
                        )}
                      </div>
                      <div>
                        <label htmlFor="book-city" className="block text-[11px] font-bold text-gray-600 uppercase tracking-wide mb-1.5">
                          City
                        </label>
                        <input
                          id="book-city"
                          type="text"
                          value={bookCity}
                          onChange={(e) => setBookCity(e.target.value)}
                          className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900"
                        />
                        {formErrors.city && (
                          <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1">
                            <AlertCircle size={12} aria-hidden="true" /> {formErrors.city}
                          </p>
                        )}
                      </div>
                      <div>
                        <label htmlFor="book-state" className="block text-[11px] font-bold text-gray-600 uppercase tracking-wide mb-1.5">
                          State
                        </label>
                        <select
                          id="book-state"
                          value={bookState}
                          onChange={(e) => setBookState(e.target.value)}
                          className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 cursor-pointer"
                        >
                          {INDIAN_STATES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="mt-4">
                      <label htmlFor="book-notes" className="block text-[11px] font-bold text-gray-600 uppercase tracking-wide mb-1.5">
                        Notes (Optional)
                      </label>
                      <textarea
                        id="book-notes"
                        rows={2}
                        value={bookDescription}
                        onChange={(e) => setBookDescription(e.target.value)}
                        placeholder="E.g. Preferred time slot or floor details..."
                        className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="group w-full py-4 bg-brand-green-700 hover:bg-brand-green-800 text-white font-bold text-sm rounded-xl shadow-md cursor-pointer transition-all flex items-center justify-center gap-2.5"
                  >
                    <img src="/icons/schedule-pickup-3d.svg" alt="" aria-hidden="true" className="w-5 h-5 object-contain" />
                    <span>Schedule Doorstep Pickup</span>
                    <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                  </button>
                  <p className="text-center text-xs text-gray-500">
                    Free pickup across Delhi NCR. Instant payment via UPI or cash after weighing.
                  </p>
                </form>
              </ScrollReveal>

              {/* Right: Payout Estimator */}
              <aside className="lg:col-span-5 space-y-5 lg:sticky lg:top-28">
                <ScrollReveal delay={90} className="bg-white rounded-2xl border border-brand-green-300 p-6 shadow-sm relative overflow-hidden">
                  <p className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-brand-green-700 mb-2">
                    Live Payout Estimator
                  </p>
                  <h2 className="text-lg font-extrabold text-gray-900 font-display">Your Basket Value</h2>

                  <div className="mt-4 bg-gray-50 rounded-2xl border border-gray-200/80 p-3 space-y-2 max-h-52 overflow-y-auto no-scrollbar">
                    {basketItems.length === 0 ? (
                      <p className="text-center text-xs text-gray-500 py-4">Add items from the left to see estimate</p>
                    ) : (
                      basketItems.map((item) => {
                        const obj = SCRAP_OBJECTS.find((o) => o.id === item.id);
                        if (!obj) return null;
                        return (
                          <div key={item.id} className="flex justify-between items-center text-xs p-2.5 bg-white rounded-xl border border-gray-200/80">
                            <div>
                              <span className="font-bold text-gray-800 block">{obj.name}</span>
                              <span className="text-gray-500 font-mono">
                                {item.weight} {obj.unit} × ₹{obj.rate}
                              </span>
                            </div>
                            <span className="font-extrabold text-brand-green-700 font-mono">
                              ₹{(obj.rate * item.weight).toLocaleString("en-IN")}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <div className="mt-4 bg-brand-green-50 border border-brand-green-200 rounded-2xl p-5 text-center">
                    <p className="text-[10px] text-gray-600 uppercase font-extrabold tracking-widest">Estimated Payout</p>
                    <div className="flex items-baseline justify-center gap-1 mt-1.5">
                      <span className="text-brand-green-700 text-xl font-bold">₹</span>
                      <span className="text-3xl font-extrabold text-gray-900 font-mono">
                        {calculatedPayout.toLocaleString("en-IN")}
                      </span>
                      <span className="text-brand-green-700 text-sm font-bold ml-1">INR</span>
                    </div>
                    <p className="text-[11px] text-gray-600 mt-1">Final amount verified on digital scale at pickup</p>
                  </div>

                  <a
                    href="#booking-form"
                    className="group mt-4 w-full flex items-center justify-center gap-2 py-3.5 bg-brand-green-700 hover:bg-brand-green-800 text-white font-bold text-sm rounded-xl transition-all"
                  >
                    <span>Proceed to Address</span>
                    <ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                  </a>
                </ScrollReveal>

                {/* How it works summary */}
                <div className="bg-white border border-gray-200 rounded-2xl p-5">
                  <p className="text-[11px] uppercase font-extrabold text-gray-500 tracking-wider flex items-center gap-1.5 mb-3">
                    <Info size={13} className="text-brand-green-700" aria-hidden="true" /> Pickup Guarantee
                  </p>
                  <div className="space-y-3">
                    {[
                      "Support desk open daily 8:30 AM – 7:30 PM (+91 96504 66229).",
                      "Instant payment via UPI or cash before the collector leaves.",
                      "Zero pickup, weighing, or inspection charges.",
                    ].map((text, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
                        <span className="w-5 h-5 bg-brand-green-50 border border-brand-green-200 text-brand-green-800 rounded-full flex items-center justify-center text-[10px] font-extrabold shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <p>{text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>

      {/* GUEST CONTACT MODAL */}
      {showAuthOverlay && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl relative animate-zoom-in border border-gray-200">
            <button
              type="button"
              aria-label="Close booking contact dialog"
              onClick={() => setShowAuthOverlay(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-800 hover:bg-gray-100 rounded-full transition cursor-pointer"
            >
              <X size={16} />
            </button>
            <img
              src="/logo-icon.png"
              alt="Wastedge Global Solutions PVT. LTD. Logo"
              className="w-11 h-11 object-contain mb-4"
            />
            <h3 id="booking-modal-title" className="text-xl font-extrabold text-gray-900 font-display">
              Let&apos;s Secure Your Booking
            </h3>
            <p className="text-sm text-gray-600 mt-1">We need your contact details to coordinate collector arrival.</p>

            {authFormError && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-xs font-semibold mt-4 flex items-center gap-2">
                <AlertCircle size={14} aria-hidden="true" /> {authFormError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4 mt-5">
              <div>
                <label htmlFor="guest-name" className="block text-[11px] font-bold text-gray-600 uppercase tracking-wide mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User size={14} className="absolute left-3.5 top-3.5 text-gray-400" aria-hidden="true" />
                  <input
                    id="guest-name"
                    type="text"
                    placeholder="e.g. Aarav Sharma"
                    value={authFormName}
                    onChange={(e) => setAuthFormName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl pl-10 pr-4 py-3 text-sm text-gray-900 placeholder:text-gray-400"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="guest-phone" className="block text-[11px] font-bold text-gray-600 uppercase tracking-wide mb-1.5">
                  Mobile Number
                </label>
                <div className="relative">
                  <Phone size={14} className="absolute left-3.5 top-3.5 text-gray-400" aria-hidden="true" />
                  <input
                    id="guest-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="10-digit mobile number"
                    value={authFormPhone}
                    onChange={(e) => setAuthFormPhone(e.target.value.replace(/\D/g, ""))}
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl pl-10 pr-4 py-3 text-sm font-mono text-gray-900 placeholder:text-gray-400"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3.5 bg-brand-green-700 hover:bg-brand-green-800 text-white font-bold text-sm rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 mt-2"
              >
                <span>Continue &amp; Schedule Pickup</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* PHOTO UPLOAD MODAL */}
      {showOptionalPhotoStep && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="photo-modal-title"
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl max-w-lg w-full p-8 shadow-2xl relative animate-zoom-in border border-gray-200">
            <button
              type="button"
              aria-label="Close photo dialog"
              onClick={() => setShowOptionalPhotoStep(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-800 rounded-full transition cursor-pointer"
            >
              <X size={16} />
            </button>
            <span className="inline-block bg-brand-green-50 border border-brand-green-200 text-brand-green-800 text-[10px] font-bold px-3 py-1 rounded-full mb-3 uppercase tracking-wider">
              Optional Step
            </span>
            <h3 id="photo-modal-title" className="text-xl font-extrabold text-gray-900 font-display">
              Add Photos of Your Scrap
            </h3>
            <p className="text-sm text-gray-600 mt-1">Helps our pickup crew bring the right vehicle. You can skip this.</p>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                if (e.dataTransfer.files) appendUploadedFiles(e.dataTransfer.files);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all mt-5 flex flex-col items-center ${
                isDragOver
                  ? "border-brand-green-500 bg-brand-green-50"
                  : "border-gray-300 bg-gray-50 hover:border-brand-green-400 hover:bg-brand-green-50/40"
              }`}
            >
              <input
                type="file"
                ref={fileInputRef}
                multiple
                accept="image/*"
                onChange={(e) => {
                  if (e.target.files) appendUploadedFiles(e.target.files);
                }}
                className="hidden"
              />
              <Camera size={32} className="text-gray-400 mb-2" aria-hidden="true" />
              <span className="text-sm font-bold text-gray-700">Drag &amp; drop or click to upload</span>
              <span className="text-xs text-gray-500 mt-1">Up to 5 images</span>
            </div>

            {postAuthImages.length > 0 && (
              <div className="grid grid-cols-5 gap-2 mt-4">
                {postAuthImages.map((b64, idx) => (
                  <div key={idx} className="relative rounded-xl overflow-hidden aspect-square border border-gray-200">
                    <img src={b64} alt={`Scrap upload ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      aria-label={`Remove image ${idx + 1}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setPostAuthImages((prev) => prev.filter((_, i) => i !== idx));
                      }}
                      className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-0.5 cursor-pointer"
                    >
                      <X size={10} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setPostAuthImages([]);
                  handleFinalBookingSubmit(true);
                }}
                className="py-3.5 border border-gray-300 text-gray-700 font-bold text-sm rounded-xl hover:bg-gray-50 transition-all cursor-pointer disabled:opacity-50"
              >
                Skip &amp; Confirm
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleFinalBookingSubmit(false)}
                className="py-3.5 bg-brand-green-700 hover:bg-brand-green-800 text-white font-bold text-sm rounded-xl transition-all cursor-pointer shadow-md disabled:opacity-50"
              >
                {isSubmitting
                  ? "Confirming..."
                  : postAuthImages.length > 0
                    ? `Confirm with ${postAuthImages.length} Photo${postAuthImages.length > 1 ? "s" : ""}`
                    : "Confirm Pickup"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
