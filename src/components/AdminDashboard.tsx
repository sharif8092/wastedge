import { AdminRates } from "./AdminRates";
import { IndianRupee } from "lucide-react";
import { WhatsAppReport, whatsappEnabled } from "./WhatsApp";
import { Link } from "react-router-dom";
import { mapLink, validPoint } from "../lib/pickupLocation";
import React, { useEffect, useState } from "react";
import { 
  Profile, 
  Vendor, 
  PickupRequest, 
  Category, 
  PickupRequestStatus
} from "../types";
import { 
  Home,
  ShieldCheck,
  LayoutDashboard, 
  Truck, 
  CheckCircle, 
  AlertCircle, 
  Users, 
  History, 
  X, 
  Check, 
  Trash, 
  User, 
  Search, 
  AlertTriangle,
  Camera,
  MessageCircle,
  MapPin,
  Navigation,
} from "lucide-react";

interface AdminDashboardProps {
  profile: Profile;
  profiles: Profile[];
  vendors: Vendor[];
  requests: PickupRequest[];
  categories: Category[];
  onLogout: () => void;
  onAssignVendor: (requestId: string, vendorId: string) => Promise<void>;
  onUpdateStatusByAdmin: (requestId: string, status: PickupRequestStatus) => Promise<void>;
  onDeleteRequest: (requestId: string) => Promise<void>;
  onApproveVendor: (vendorId: string) => Promise<void>;
  onRejectVendor: (vendorId: string, reason: string) => Promise<void>;
  onPromoteCustomer: (customer: Profile) => Promise<void>;
  onDeleteUser: (userId: string) => Promise<void>;
  onUpdateAvatar: (userId: string, avatarUrl: string) => Promise<void>;
  onCreateCollector: (
    fullName: string,
    email: string,
    phone: string,
    password: string,
    businessName: string,
    serviceAreas: string[]
  ) => Promise<boolean>;
  onCreateVendor: (
    fullName: string,
    email: string,
    phone: string,
    password: string,
    businessName: string,
    serviceAreas: string[]
  ) => Promise<boolean>;
}

type AdminTab = "overview" | "requests" | "vendors" | "collectors" | "customers" | "rates" | "admins";

const ADMIN_TAB_STORAGE_KEY = "wastedge-admin-active-tab";
const ADMIN_TABS: AdminTab[] = ["overview", "requests", "vendors", "collectors", "customers", "rates", "admins"];

export function AdminDashboard({
  profile,
  profiles,
  vendors,
  requests,
  categories,
  onLogout,
  onAssignVendor,
  onUpdateStatusByAdmin,
  onDeleteRequest,
  onApproveVendor,
  onRejectVendor,
  onPromoteCustomer,
  onDeleteUser,
  onUpdateAvatar,
  onCreateCollector,
  onCreateVendor,
}: AdminDashboardProps) {
  const localProfiles = profiles;
  const localVendors = vendors;
  const localRequests = requests;
  const getAccountType = (vendor: Vendor): "vendor" | "collector" =>
    vendor.account_type || "collector";

  const [activeTab, setActiveTab] = useState<AdminTab>(() => {
    const storedTab = sessionStorage.getItem(ADMIN_TAB_STORAGE_KEY);
    return storedTab && ADMIN_TABS.includes(storedTab as AdminTab)
      ? (storedTab as AdminTab)
      : "overview";
  });

  useEffect(() => {
    sessionStorage.setItem(ADMIN_TAB_STORAGE_KEY, activeTab);
  }, [activeTab]);

  // Search & Filter state
  const [requestSearch, setRequestSearch] = useState("");
  const [requestStatusFilter, setRequestStatusFilter] = useState<string>("all");
  const [vendorSearch, setVendorSearch] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");

  // Rejection modal state
  const [rejectVendorId, setRejectVendorId] = useState<string | null>(null);
  const [rejectReasonText, setRejectReasonText] = useState("");
  const [rejectError, setRejectError] = useState("");

  // Delete confirmations states
  const [deleteTargetRequest, setDeleteTargetRequest] = useState<string | null>(null);
  const [promotion, setPromotion] = useState<Profile | null>(null);
  const [promoting, setPromoting] = useState(false);
  const [promotionError, setPromotionError] = useState("");
  const [adminSearch, setAdminSearch] = useState("");

  function requestPromotion(customer: Profile) {
    setPromotionError("");
    setPromotion(customer);
  }

  async function confirmPromotion() {
    if (!promotion || promoting) return;
    setPromoting(true);
    setPromotionError("");
    try {
      await onPromoteCustomer(promotion);
      setPromotion(null);
      setAdminSearch("");
      setActiveTab("admins");
    } catch (err) {
      setPromotionError(err instanceof Error ? err.message : "Please refresh and try again.");
    } finally {
      setPromoting(false);
    }
  }

  const [deleteTargetUser, setDeleteTargetUser] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [showCreateCollector, setShowCreateCollector] = useState(false);
  const [createCollectorName, setCreateCollectorName] = useState("");
  const [createCollectorEmail, setCreateCollectorEmail] = useState("");
  const [createCollectorPhone, setCreateCollectorPhone] = useState("");
  const [createCollectorPassword, setCreateCollectorPassword] = useState("");
  const [createCollectorBusiness, setCreateCollectorBusiness] = useState("");
  const [createCollectorAreas, setCreateCollectorAreas] = useState("");
  const [createCollectorError, setCreateCollectorError] = useState("");
  const [showCreateVendor, setShowCreateVendor] = useState(false);
  const [createVendorName, setCreateVendorName] = useState("");
  const [createVendorEmail, setCreateVendorEmail] = useState("");
  const [createVendorPhone, setCreateVendorPhone] = useState("");
  const [createVendorPassword, setCreateVendorPassword] = useState("");
  const [createVendorBusiness, setCreateVendorBusiness] = useState("");
  const [createVendorAreas, setCreateVendorAreas] = useState("");
  const [createVendorError, setCreateVendorError] = useState("");

  // Detail View State
  const [previewId, setPreviewId] = useState<string | null>(null);
  const previewRequestDetail = localRequests.find(r => r.id === previewId);

  // Statistics summaries
  const customerCount = localProfiles.filter(p => p.role === "customer").length;
  const approvedVendorsCount = localVendors.filter(
    (v) => getAccountType(v) === "vendor" && v.verification_status === "approved"
  ).length;
  const pendingVendorsCount = localVendors.filter(
    (v) => getAccountType(v) === "vendor" && v.verification_status === "pending"
  ).length;
  const totalRequestsCount = localRequests.length;
  const pendingRequestsCount = localRequests.filter(r => r.status === "pending").length;
  const completedRequestsCount = localRequests.filter(r => r.status === "completed").length;

  // Joint queries helper
  const getProfileForId = (
    id?: string | null,
    guestName?: string,
    guestPhone?: string
  ) => {
    return localProfiles.find(p => p.id === id) || {
      full_name: guestName || "Deleted User",
      email: "deleted@wastedge.in",
      phone: guestPhone || "0000000000",
      avatar_url: undefined,
    };
  };

  const getCategoryName = (id: string) => {
    return categories.find(c => c.id === id)?.category_name || "General Scrap";
  };

  // approved vendors for dropdown assign allocation
  const approvedVendorsList = localVendors
    .filter(v => getAccountType(v) === "collector" && v.verification_status === "approved")
    .map(v => {
      const p = localProfiles.find(prof => prof.id === v.user_id);
      return {
        user_id: v.user_id, // profile id
        displayName: `${v.business_name} (${p?.full_name || "Agent"})`
      };
    });

  const collectorsList = localVendors.filter(
    (vendor) => getAccountType(vendor) === "collector"
  );
  const activeCollectors = collectorsList.filter(
    (vendor) => vendor.verification_status === "approved"
  );
  const pendingCollectors = collectorsList.filter(
    (vendor) => vendor.verification_status === "pending"
  );

  // Filters Requests list
  const filteredRequests = localRequests.filter(req => {
    const customer = getProfileForId(req.customer_id, req.guest_name, req.guest_phone);
    const catName = getCategoryName(req.category_id);
    const searchString = `${req.id} ${customer.full_name} ${catName} ${req.pincode} ${req.city}`.toLowerCase();
    const matchesSearch = searchString.includes(requestSearch.toLowerCase());
    const matchesStatus = requestStatusFilter === "all" || req.status === requestStatusFilter;
    return matchesSearch && matchesStatus;
  });

  // Filters vendors
  const filteredVendors = localVendors.filter(v => getAccountType(v) === "vendor").filter(v => {
    const p = localProfiles.find(prof => prof.id === v.user_id);
    const searchString = `${v.business_name} ${p?.full_name || ""} ${p?.email || ""} ${p?.phone || ""}`.toLowerCase();
    return searchString.includes(vendorSearch.toLowerCase());
  });

  const adminCandidates = activeTab === "admins" && adminSearch.trim() ? localProfiles.filter(p =>
    p.role === "customer" && [p.full_name, p.email, p.phone].some(value =>
      value?.toLowerCase().includes(adminSearch.trim().toLowerCase()))) : [];

  // Filters customers
  const filteredCustomers = localProfiles
    .filter(p => p.role === "customer")
    .filter(p => {
      const searchString = `${p.full_name} ${p.email} ${p.phone}`.toLowerCase();
      return searchString.includes(customerSearch.toLowerCase());
    });

  const getStatusColor = (status: PickupRequestStatus) => {
    const colors = {
      pending: "bg-amber-100 text-amber-800 border-amber-200",
      assigned: "bg-indigo-100 text-indigo-800 border-indigo-200",
      accepted: "bg-sky-100 text-sky-800 border-sky-200",
      in_progress: "bg-blue-100 text-blue-800 border-blue-200",
      completed: "bg-green-100 text-green-800 border-green-200",
      cancelled: "bg-gray-100 text-gray-800 border-gray-200"
    };
    return colors[status] || "bg-gray-100 text-gray-800 border-gray-200";
  };

  const handleApproveClick = (vendorId: string) => {
    onApproveVendor(vendorId);
  };

  const handleRejectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectVendorId) return;
    if (!rejectReasonText.trim()) {
      setRejectError("Please explain why this vendor application was rejected.");
      return;
    }

    setRejectError("");
    onRejectVendor(rejectVendorId, rejectReasonText);
    setRejectVendorId(null);
    setRejectReasonText("");
  };

  const confirmDeleteRequest = () => {
    if (!deleteTargetRequest) return;
    onDeleteRequest(deleteTargetRequest);
    setDeleteTargetRequest(null);
  };

  const confirmDeleteUser = () => {
    if (!deleteTargetUser) return;
    onDeleteUser(deleteTargetUser);
    setDeleteTargetUser(null);
  };

  const handleCreateCollectorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateCollectorError("");
    const areas = createCollectorAreas
      .split(",")
      .map((area) => area.trim())
      .filter(Boolean);
    if (
      !createCollectorName.trim() ||
      !createCollectorEmail.trim() ||
      !/^[6-9]\d{9}$/.test(createCollectorPhone) ||
      createCollectorPassword.length < 6 ||
      !createCollectorBusiness.trim() ||
      areas.length === 0
    ) {
      setCreateCollectorError(
        "Enter a valid name, email, 10-digit phone, 6+ character password, business name and service area."
      );
      return;
    }
    if (creating) return;
    setCreating(true);
    const created = await onCreateCollector(
      createCollectorName.trim(),
      createCollectorEmail.trim(),
      createCollectorPhone,
      createCollectorPassword,
      createCollectorBusiness.trim(),
      areas
    ).finally(() => setCreating(false));
    if (!created) {
      setCreateCollectorError("Collector account could not be created. Please check the details and try again.");
      return;
    }
    setShowCreateCollector(false);
    setCreateCollectorName("");
    setCreateCollectorEmail("");
    setCreateCollectorPhone("");
    setCreateCollectorPassword("");
    setCreateCollectorBusiness("");
    setCreateCollectorAreas("");
  };

  const handleCreateVendorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateVendorError("");
    const areas = createVendorAreas
      .split(",")
      .map((area) => area.trim())
      .filter(Boolean);
    if (
      !createVendorName.trim() ||
      !createVendorEmail.trim() ||
      !/^[6-9]\d{9}$/.test(createVendorPhone) ||
      createVendorPassword.length < 6 ||
      !createVendorBusiness.trim() ||
      areas.length === 0
    ) {
      setCreateVendorError(
        "Enter a valid name, email, 10-digit phone, 6+ character password, business name and service area."
      );
      return;
    }
    if (creating) return;
    setCreating(true);
    const created = await onCreateVendor(
      createVendorName.trim(),
      createVendorEmail.trim(),
      createVendorPhone,
      createVendorPassword,
      createVendorBusiness.trim(),
      areas
    ).finally(() => setCreating(false));
    if (!created) {
      setCreateVendorError("Vendor account could not be created. Please check the details and try again.");
      return;
    }
    setShowCreateVendor(false);
    setCreateVendorName("");
    setCreateVendorEmail("");
    setCreateVendorPhone("");
    setCreateVendorPassword("");
    setCreateVendorBusiness("");
    setCreateVendorAreas("");
  };

  const buildMapUrl = (request: PickupRequest) =>
    validPoint(request)
      ? mapLink(request)
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          `${request.address}, ${request.city}, ${request.state} - ${request.pincode}`
        )}`;

  const buildWhatsAppUrl = (phone: string, message: string) => {
    const cleanPhone = phone.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
    return /^[6-9]\d{9}$/.test(cleanPhone)
      ? `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(message)}`
      : "";
  };

  const categoryAnalytics = categories
    .map((category) => ({
      title: category.category_name,
      count: localRequests.filter((request) => request.category_id === category.id).length,
    }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row relative">
      
      {/* Sidebar navigation */}
      <aside className="w-full md:w-68 bg-white border-b md:border-b-0 md:border-r border-slate-200 p-4 md:p-6 flex flex-col md:h-screen md:overflow-y-auto sticky top-0 z-30">
        <div className="flex items-center gap-3 pb-3 md:pb-6 border-b border-slate-100 mb-3 md:mb-6 text-left">
          <img
            src="/logo-icon.png"
            alt="Wastedge Global Solutions Private Limited Logo"
            className="w-8 h-8 md:w-9 md:h-9 object-contain shrink-0"
          />
          <div>
            <span className="text-sm md:text-lg font-bold tracking-tight text-slate-800 font-display">
              Wastedge Global Solutions Private Limited
            </span>
          </div>
        </div>

        {/* Admin profile snippet */}
        <div className="hidden md:flex items-center gap-3 p-4 bg-gray-50 border border-gray-100 rounded-2xl mb-8 text-left">
          <div className="relative shrink-0">
            <img
              className="w-10 h-10 rounded-full object-cover border-2 border-brand-green-300"
              src={profile.avatar_url || "/logo-icon.png"}
              alt="Admin profile"
            />
            <AvatarUploadButton
              userId={profile.id}
              label="Change admin DP"
              onUpdateAvatar={onUpdateAvatar}
              compact
            />
          </div>
          <div>
            <span className="block font-extrabold text-sm text-gray-800 truncate">{profile.full_name.split(' ')[0]}</span>
            <span className="inline-flex py-0.2 px-2 bg-brand-green-100 text-brand-green-700 rounded-full text-[9px] font-bold tracking-widest font-mono uppercase mt-1">
              {profile.role} user
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-1 gap-2 mb-3 md:mb-5">
          <Link to="/" className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50">
            <Home size={16} /> Back to Home
          </Link>
          <Link to="/customer-dashboard" className="flex items-center justify-center gap-2 rounded-xl bg-brand-green-700 py-2.5 text-xs font-bold text-white hover:bg-brand-green-800">
            <User size={16} /> Customer View
          </Link>
        </div>

        {/* Tabs sidebar selectors */}
        <nav className="flex gap-2 overflow-x-auto no-scrollbar md:block md:space-y-1.5 md:shrink-0 md:grow text-left">
          <SidebarNavBtn 
            active={activeTab === "overview"} 
            onClick={() => setActiveTab("overview")} 
            icon={<LayoutDashboard size={18} />} 
            label="Live Statistics" 
          />
          <SidebarNavBtn 
            active={activeTab === "requests"} 
            onClick={() => setActiveTab("requests")} 
            icon={<History size={18} />} 
            label="Pickup requests"
          />
          <SidebarNavBtn active={activeTab === "rates"} onClick={() => setActiveTab("rates")} icon={<IndianRupee size={18} />} label="Rate Card" />
          <SidebarNavBtn 
            active={activeTab === "vendors"} 
            onClick={() => setActiveTab("vendors")} 
            icon={<Truck size={18} />} 
            label="Manage Vendors" 
          />
          <SidebarNavBtn
            active={activeTab === "collectors"}
            onClick={() => setActiveTab("collectors")}
            icon={<Navigation size={18} />}
            label="Manage Collectors"
          />
          <SidebarNavBtn 
            active={activeTab === "customers"} 
            onClick={() => setActiveTab("customers")} 
            icon={<Users size={18} />} 
            label="Manage Customers" 
          />
          <SidebarNavBtn active={activeTab === "admins"} onClick={() => setActiveTab("admins")} icon={<ShieldCheck size={18} />} label="Manage Admins" />
        </nav>

        {/* Realtime database status bar */}
        <div className="hidden md:block bg-brand-green-50/50 p-4 rounded-2xl mb-6 border border-brand-green-100 text-brand-green-800 text-left">
          <div className="flex items-center gap-1.5 font-bold text-xs select-none">
            <span className="inline-block w-2.5 h-2.5 bg-green-500 rounded-full animate-ping"></span>
            <span>Realtime Synchronized</span>
          </div>
          <span className="block text-[9.5px] text-gray-500 mt-1 leading-normal">Interactive database updates. Actions mirror on respective worker screens.</span>
        </div>

        {/* Logout */}
        <button 
          onClick={() => {
            sessionStorage.removeItem(ADMIN_TAB_STORAGE_KEY);
            onLogout();
          }}
          className="hidden md:flex w-full py-3.5 border border-red-200 bg-red-50 text-red-700 rounded-xl text-sm font-extrabold hover:bg-red-100 tracking-wider transition cursor-pointer items-center justify-center gap-2"
        >
          Logout Console
        </button>
      </aside>

      {/* Main Panel */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-10 md:max-h-screen md:overflow-y-auto">
        <div className="md:hidden flex items-center justify-between gap-3 pb-4 mb-5 border-b border-gray-200">
          <div>
            <h1 className="text-lg font-extrabold text-gray-900 font-display">Admin Control Room</h1>
            <p className="text-[10px] text-gray-500">Welcome, {profile.full_name.split(" ")[0]}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              sessionStorage.removeItem(ADMIN_TAB_STORAGE_KEY);
              onLogout();
            }}
            className="px-3 py-2 border border-red-200 bg-red-50 text-red-700 rounded-xl text-xs font-bold cursor-pointer"
          >
            Logout
          </button>
        </div>
        
        {/* TOP METADATA BAR FOR DESKTOP */}
        <div className="hidden md:flex justify-between items-center border-b border-gray-100 pb-6 mb-8 text-left">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight font-display">Wastedge Global Solutions Private Limited Admin Control Room</h1>
            <p className="text-xs text-gray-400 mt-1 font-sans">Dispatch garbage collectors, review vendor records, and audit active recycling.</p>
          </div>
          <div className="text-right">
            <span className="text-xs font-mono text-gray-400 block tracking-wider uppercase">Live Session Node</span>
            <span className="text-sm font-semibold text-gray-700">Administrator: {profile.email}</span>
          </div>
        </div>

        {activeTab === "rates" && <AdminRates />}
        {/* TAB 1: STATISTICS OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-8 text-left animate-fade-in">
            {/* Core Counter Stats Card Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
              
              <div className="bg-white/80 backdrop-blur-md p-5 rounded-[24px] border border-slate-200 shadow-xl shadow-slate-100/40 flex items-center justify-between group hover:-translate-y-1 transition-all duration-300">
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Customers</span>
                  <span className="block text-2xl font-black text-slate-800 mt-1">{customerCount}</span>
                </div>
                <div className="p-3 bg-slate-50 text-slate-500 rounded-xl group-hover:bg-slate-100 transition-colors">
                  <Users size={18} />
                </div>
              </div>

              <div className="bg-white/80 backdrop-blur-md p-5 rounded-[24px] border border-slate-200 shadow-xl shadow-slate-100/40 flex items-center justify-between relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Active Vendors</span>
                  <span className="block text-2xl font-black text-slate-800 mt-1">{approvedVendorsCount}</span>
                </div>
                <div className="p-3 bg-slate-50 text-slate-500 rounded-xl group-hover:bg-slate-100 transition-colors">
                  <Truck size={18} />
                </div>
                {pendingVendorsCount > 0 && (
                  <span className="absolute top-2 right-2 px-2 py-0.5 bg-amber-500 text-white font-black text-[8px] rounded-full uppercase tracking-wider">
                    {pendingVendorsCount} PENDING
                  </span>
                )}
              </div>

              <div className="bg-white/80 backdrop-blur-md p-5 rounded-[24px] border border-slate-200 shadow-xl shadow-slate-100/40 flex items-center justify-between group hover:-translate-y-1 transition-all duration-300">
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Requests</span>
                  <span className="block text-2xl font-black text-slate-800 mt-1">{totalRequestsCount}</span>
                </div>
                <div className="p-3 bg-slate-50 text-slate-500 rounded-xl group-hover:bg-slate-100 transition-colors">
                  <History size={18} />
                </div>
              </div>

              <div className="bg-white/80 backdrop-blur-md p-5 rounded-[24px] border border-amber-100 shadow-xl shadow-amber-50/40 flex items-center justify-between group hover:-translate-y-1 transition-all duration-300">
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-700">Unassigned Pile</span>
                  <span className="block text-2xl font-black text-slate-800 mt-1">{pendingRequestsCount}</span>
                </div>
                <div className="p-3 bg-amber-50 text-amber-500 rounded-xl">
                  <AlertCircle size={18} />
                </div>
              </div>

              <div className="bg-white/80 backdrop-blur-md p-5 rounded-[24px] border border-emerald-100 shadow-xl shadow-emerald-50/40 flex items-center justify-between group hover:-translate-y-1 transition-all duration-300">
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-brand-green-600">Completed Cycles</span>
                  <span className="block text-2xl font-black text-slate-800 mt-1">{completedRequestsCount}</span>
                </div>
                <div className="p-3 bg-brand-green-50 text-brand-green-600 rounded-xl">
                  <CheckCircle size={18} />
                </div>
              </div>

            </div>

            {/* Quick attention review boxes */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
              
              {/* Box 1: Pending Vendor Audits */}
              {pendingVendorsCount > 0 && (
              <div className="glass-card shadow-xl p-6 rounded-[28px] hover:shadow-2xl transition-all duration-300">
                <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4 font-display">
                  <h3 className="font-extrabold text-gray-950 text-base flex items-center gap-2">
                    <Truck className="text-amber-500" size={18} /> Pending Vendor Approvals ({pendingVendorsCount})
                  </h3>
                  <button onClick={() => setActiveTab("vendors")} className="text-xs text-brand-green-700 font-bold hover:underline cursor-pointer">
                    Manage Board
                  </button>
                </div>

                  <div className="space-y-3">
                    {localVendors
                      .filter(v => getAccountType(v) === "vendor" && v.verification_status === "pending")
                      .slice(0, 3)
                      .map(v => {
                        const contact = getProfileForId(v.user_id);
                        return (
                          <div key={v.id} className="p-4 bg-gray-50 border border-gray-100 rounded-2xl flex items-center justify-between text-xs">
                            <div className="text-left">
                              <span className="block font-bold text-gray-800">{v.business_name}</span>
                              <span className="text-gray-500 block mt-0.5">Owner: {contact.full_name} • Email: {contact.email}</span>
                              <span className="text-[10px] text-gray-400 font-mono block mt-1.5">Areas: {v.service_areas.join(", ")}</span>
                            </div>
                            <div className="flex gap-1.5 shrink-0 ml-4">
                              <button 
                                onClick={() => handleApproveClick(v.id)}
                                aria-label={`Approve ${v.business_name}`}
                                className="p-2.5 bg-brand-green-600 text-white rounded-xl shadow-xs hover:bg-brand-green-700 cursor-pointer"
                              >
                                <Check size={14} />
                              </button>
                              <button 
                                onClick={() => setRejectVendorId(v.id)}
                                aria-label={`Reject ${v.business_name}`}
                                className="p-2.5 bg-red-50 text-red-500 border border-red-100 rounded-xl hover:bg-red-100 cursor-pointer"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
              </div>
              )}

              {/* Box 2: Pending Vendor Allocation */}
              <div className="glass-card shadow-xl p-6 rounded-[28px] hover:shadow-2xl transition-all duration-300">
                <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
                  <h3 className="font-extrabold text-gray-950 text-base flex items-center gap-2 font-display">
                    <AlertCircle className="text-amber-500 animate-pulse" size={18} /> Direct Vendor Allocation ({pendingRequestsCount})
                  </h3>
                  <button onClick={() => setActiveTab("requests")} className="text-xs text-brand-green-700 font-bold hover:underline cursor-pointer">
                    Manage Schedule
                  </button>
                </div>

                {pendingRequestsCount === 0 ? (
                  <div className="text-center py-12 text-xs text-gray-400">
                    No unassigned customer garbage files. Clean table!
                  </div>
                ) : (
                  <div className="space-y-3">
                    {localRequests
                      .filter(r => r.status === "pending")
                      .slice(0, 3)
                      .map(req => {
                        const client = getProfileForId(req.customer_id, req.guest_name, req.guest_phone);
                        return (
                          <div key={req.id} className="p-4 bg-gray-50 border border-gray-100 rounded-2xl flex items-center justify-between text-xs">
                            <div className="text-left overflow-hidden min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-gray-800">{getCategoryName(req.category_id)}</span>
                                <span className="text-[10px] font-semibold font-mono text-gray-400">#{req.id}</span>
                              </div>
                              <span className="block text-gray-500 truncate mt-1">Client: {client.full_name} • Location: {req.city} ({req.pincode})</span>
                            </div>

                            <div className="shrink-0 flex gap-1.5 ml-4">
                              <button 
                                onClick={() => setActiveTab("requests")}
                                className="px-3.5 py-1.5 bg-brand-green-600 text-white rounded-xl text-[10px] font-bold shadow-xs cursor-pointer"
                              >
                                Dispatch Vendor
                              </button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>

            </div>

            {/* Custom SVG performance trends dashboard graphics */}
            <div className="glass-card p-6 md:p-8 rounded-[28px] text-left mt-8 shadow-xl hover:shadow-2xl transition-all duration-300">
              <span className="text-xs font-bold text-gray-400 block uppercase tracking-wider">Historical Analytics Grid Overview</span>
              <h3 className="font-bold text-gray-800 text-base mt-2 mb-6">Recycled Scrap Category Weights</h3>
              
              {categoryAnalytics.length === 0 ? (
                <p className="text-xs text-gray-400">Request analytics will appear after customers submit pickup requests.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  {categoryAnalytics.map((item, index) => {
                    const accents = [
                      "bg-sky-50 text-sky-700 border-sky-200",
                      "bg-amber-50 text-amber-700 border-amber-200",
                      "bg-emerald-50 text-emerald-700 border-emerald-200",
                      "bg-purple-50 text-purple-700 border-purple-200",
                    ];
                    const percent = totalRequestsCount === 0 ? 0 : Math.round((item.count / totalRequestsCount) * 100);
                    return (
                      <AnalyticsBlock
                        key={item.title}
                        title={item.title}
                        wt={`${item.count} requests`}
                        accent={accents[index]}
                        percent={`${percent}%`}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: REQUESTS MANAGEMENT TABLE */}
        {activeTab === "requests" && (
          <div className="space-y-6 text-left animate-fade-in">
            <div className="pb-4 border-b border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900 font-display">Cargo Schedule & Allocations</h2>
                <p className="text-xs text-gray-400 mt-1">View active scrap listings, allocate near-by certified vendors, or edit states.</p>
              </div>

              {/* Filters Box */}
              <div className="flex flex-col sm:flex-row flex-wrap gap-2 w-full sm:w-auto">
                <div className="relative font-sans text-xs w-full sm:w-auto">
                  <Search size={14} className="absolute left-3 top-2.5 text-gray-400" />
                  <input 
                    type="text" 
                    value={requestSearch}
                    onChange={(e) => setRequestSearch(e.target.value)}
                    placeholder="Search ID, Client, Pincode..."
                    className="w-full sm:w-auto pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl"
                  />
                </div>
                <select
                  value={requestStatusFilter}
                  onChange={(e) => setRequestStatusFilter(e.target.value)}
                  className="bg-white border border-gray-200 rounded-xl text-xs px-3.5"
                >
                  <option value="all">All statuses</option>
                  <option value="pending">Pending Admin Assignment</option>
                  <option value="assigned">Vendor Assigned</option>
                  <option value="accepted">Accepted by Vendor</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed Successfully</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            {filteredRequests.length === 0 ? (
              <div className="glass-card p-16 rounded-[28px] text-center shadow-lg bg-white/40">
                <History className="mx-auto mb-4 text-gray-300" size={36} />
                <h4 className="font-bold text-gray-700 text-sm">No matching pickup requests</h4>
                <p className="text-xs text-gray-400 mt-1">Refine your search triggers or status filters.</p>
              </div>
            ) : (
              <div className="glass-card rounded-[28px] overflow-x-auto shadow-xl shadow-slate-100/40">
                <table className="w-full min-w-[1050px] text-left font-sans text-sm">
                  <thead className="bg-gray-50/80 text-xs font-bold text-gray-500 uppercase border-b border-gray-200">
                    <tr>
                      <th className="p-4">Ref ID</th>
                      <th className="p-4">Customer Details</th>
                      <th className="p-4 font-display font-semibold text-gray-600">Recycle Type</th>
                      <th className="p-4">Destination Pin/Info</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Assign licensed vendor</th>
                      <th className="p-4 text-right">Row actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredRequests.map(req => {
                      const client = getProfileForId(req.customer_id, req.guest_name, req.guest_phone);
                      return (
                        <tr key={req.id} className="hover:bg-gray-50/50 transition">
                          <td className="p-4 font-mono font-bold text-xs text-gray-400">#{req.id}</td>
                          <td className="p-4">
                            <span className="block font-bold text-gray-800">{client.full_name}</span>
                            <span className="block text-[10.5px] text-gray-400 font-mono">+91 {client.phone}</span>
                          </td>
                          <td className="p-4">
                            <span className="font-bold text-gray-800 block">{getCategoryName(req.category_id)}</span>
                            <span className="block text-[10px] text-gray-400 line-clamp-1 max-w-[150px]">{req.description}</span>
                          </td>
                          <td className="p-4 text-xs text-gray-500">
                            <span className="block font-bold mt-0.5 text-gray-800">{req.pincode} • {req.city}</span>
                            <span className="block text-[10px] truncate max-w-[130px]">{req.address}</span>
                          </td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded-full border text-[9.5px] font-bold font-mono tracking-wider uppercase ${getStatusColor(req.status)}`}>
                              {req.status}
                            </span>
                          </td>
                          
                          {/* Vendor allocation and status controls */}
                          <td className="p-4">
                            <div className="space-y-2">
                              <select
                                value={req.vendor_id || ""}
                                onChange={(e) => {
                                  void onAssignVendor(req.id, e.target.value);
                                }}
                                disabled={["completed", "cancelled"].includes(req.status)}
                                aria-label={`Assign collector to request ${req.id}`}
                                className="w-full bg-white border border-gray-200 text-[11px] rounded-lg p-1.5 font-sans disabled:bg-gray-100 disabled:text-gray-400"
                              >
                                <option value="">Unassigned</option>
                                {approvedVendorsList.map((vendor) => (
                                  <option key={vendor.user_id} value={vendor.user_id}>
                                    {vendor.displayName}
                                  </option>
                                ))}
                              </select>
                              <select
                                value={req.status}
                                onChange={(e) => void onUpdateStatusByAdmin(req.id, e.target.value as PickupRequestStatus)}
                                aria-label={`Update status for request ${req.id}`}
                                className="w-full bg-white border border-gray-200 text-[11px] rounded-lg p-1.5 font-sans"
                              >
                                <option value="pending">Pending</option>
                                <option value="assigned" disabled={!req.vendor_id}>Assigned</option>
                                <option value="accepted" disabled={!req.vendor_id}>Accepted</option>
                                <option value="in_progress" disabled={!req.vendor_id}>In Progress</option>
                                <option value="completed">Completed</option>
                                <option value="cancelled">Cancelled</option>
                              </select>
                            </div>
                          </td>

                          <td className="p-4 text-right">
                            <div className="flex justify-end gap-1.5">
                              <button
                                onClick={() => setPreviewId(req.id)}
                                aria-label={`View details for request ${req.id}`}
                                className="p-2 border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600 cursor-pointer"
                                title="Pickup details and messages"
                              >
                                {whatsappEnabled ? <MessageCircle size={15} /> : <Camera size={13} />}
                              </button>
                              <button
                                onClick={() => setDeleteTargetRequest(req.id)}
                                aria-label={`Delete request ${req.id}`}
                                className="p-2 border border-red-200 rounded-xl text-red-500 hover:bg-red-50 cursor-pointer"
                                title="Delete schedule row"
                              >
                                <Trash size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB: MANAGE COLLECTORS */}
        {activeTab === "collectors" && (
          <div className="space-y-6 text-left animate-fade-in">
            <div className="pb-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-gray-900 font-display">Manage Pickup Collectors</h2>
                <p className="text-xs text-gray-400 mt-1">
                  Share assigned pickup details with collectors and customers over WhatsApp, or open the exact pickup location in Google Maps.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateCollector(true)}
                className="px-4 py-2 bg-brand-green-700 hover:bg-brand-green-800 text-white text-xs font-bold rounded-xl cursor-pointer shrink-0"
              >
                + Create Collector Account
              </button>
            </div>

            {pendingCollectors.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-[28px] p-5">
                <h3 className="font-extrabold text-gray-900 text-sm font-display">
                  Pending Collector Approvals ({pendingCollectors.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                  {pendingCollectors.map((collector) => {
                    const contact = getProfileForId(collector.user_id);
                    return (
                      <div key={collector.id} className="bg-white border border-amber-200 rounded-2xl p-4">
                        <p className="font-bold text-sm text-gray-900">{collector.business_name}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {contact.full_name} • +91 {contact.phone}
                        </p>
                        <p className="text-[10px] text-gray-400 mt-1">
                          Areas: {collector.service_areas.join(", ")}
                        </p>
                        <div className="flex gap-2 mt-3">
                          <button
                            type="button"
                            onClick={() => void onApproveVendor(collector.id)}
                            className="px-3 py-2 bg-brand-green-700 text-white text-[10px] font-bold rounded-lg cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => setRejectVendorId(collector.id)}
                            className="px-3 py-2 border border-red-200 text-red-600 text-[10px] font-bold rounded-lg cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeCollectors.length === 0 ? (
              <div className="glass-card p-16 rounded-[28px] text-center shadow-lg bg-white/40">
                <Truck className="mx-auto mb-4 text-gray-300" size={36} />
                <h4 className="font-bold text-gray-700 text-sm">No approved collectors</h4>
                <p className="text-xs text-gray-400 mt-1">Approve a collector first to manage assigned pickups.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                {activeCollectors.map((collector) => {
                  const contact = getProfileForId(collector.user_id);
                  const assignedRequests = localRequests.filter(
                    (request) =>
                      request.vendor_id === collector.user_id &&
                      ["assigned", "accepted", "in_progress"].includes(request.status)
                  );

                  return (
                    <article key={collector.id} className="bg-white border border-gray-200 rounded-[28px] p-5 shadow-sm">
                      <div className="flex items-start gap-3 pb-4 border-b border-gray-100">
                        <img
                          src={contact.avatar_url || "/logo-icon.png"}
                          alt={`${contact.full_name} profile`}
                          className="w-12 h-12 rounded-full object-cover border-2 border-brand-green-200"
                        />
                        <div className="min-w-0 flex-1">
                          <h3 className="font-extrabold text-gray-900 font-display">{collector.business_name}</h3>
                          <p className="text-xs text-gray-500">{contact.full_name} • +91 {contact.phone}</p>
                          <p className="text-[10px] text-gray-400 mt-1">
                            Service Areas: {collector.service_areas.join(", ") || "Not added"}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-green-100 text-green-800 text-[9px] font-bold uppercase">
                          {assignedRequests.length} Active
                        </span>
                      </div>

                      {assignedRequests.length === 0 ? (
                        <p className="text-xs text-gray-400 py-8 text-center">
                          No active pickup assigned to this collector.
                        </p>
                      ) : (
                        <div className="space-y-3 mt-4">
                          {assignedRequests.map((request) => {
                            const customer = getProfileForId(
                              request.customer_id,
                              request.guest_name,
                              request.guest_phone
                            );
                            const mapUrl = buildMapUrl(request);
                            const collectorMessage = `Hi ${contact.full_name},

New doorstep scrap pickup assigned to you.

Booking: ${request.id}
Customer: ${customer.full_name}
Phone: +91 ${customer.phone}
Address: ${request.address}, ${request.city}, ${request.state} - ${request.pincode}
Category: ${getCategoryName(request.category_id)}
Details: ${request.description}

${validPoint(request) ? "Pickup pin" : "Address search (approximate)"}:
${mapUrl}

Please contact the customer and complete the pickup.`;
                            const customerMessage = `Hi ${customer.full_name},

Your pickup has been assigned to ${collector.business_name}.

Collector: ${contact.full_name}
Collector Phone: +91 ${contact.phone}
Booking: ${request.id}
Pickup Address: ${request.address}, ${request.city}, ${request.state} - ${request.pincode}

Please contact the collector for pickup coordination.`;
                            const collectorWhatsAppUrl = buildWhatsAppUrl(contact.phone, collectorMessage);
                            const customerWhatsAppUrl = buildWhatsAppUrl(customer.phone, customerMessage);

                            return (
                              <div key={request.id} className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                                <div className="flex items-start justify-between gap-3">
                                  <div>
                                    <p className="font-bold text-sm text-gray-900">{getCategoryName(request.category_id)}</p>
                                    <p className="text-xs text-gray-500 mt-1">
                                      {customer.full_name} • +91 {customer.phone}
                                    </p>
                                    <p className="text-[10px] text-gray-400 mt-1">
                                      {request.address}, {request.city} - {request.pincode}
                                    </p>
                                  </div>
                                  <span className={`px-2 py-1 rounded-full border text-[9px] font-bold uppercase ${getStatusColor(request.status)}`}>
                                    {request.status}
                                  </span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-4">
                                  <a
                                    href={collectorWhatsAppUrl || undefined}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-disabled={!collectorWhatsAppUrl}
                                    className={`py-2 px-3 rounded-xl text-[10px] font-bold flex items-center justify-center gap-1.5 ${
                                      collectorWhatsAppUrl
                                        ? "bg-green-600 hover:bg-green-700 text-white cursor-pointer"
                                        : "bg-gray-200 text-gray-400 cursor-not-allowed pointer-events-none"
                                    }`}
                                  >
                                    <MessageCircle size={13} aria-hidden="true" />
                                    Send to Collector
                                  </a>
                                  <a
                                    href={customerWhatsAppUrl || undefined}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-disabled={!customerWhatsAppUrl}
                                    className={`py-2 px-3 rounded-xl text-[10px] font-bold flex items-center justify-center gap-1.5 ${
                                      customerWhatsAppUrl
                                        ? "bg-brand-green-700 hover:bg-brand-green-800 text-white cursor-pointer"
                                        : "bg-gray-200 text-gray-400 cursor-not-allowed pointer-events-none"
                                    }`}
                                  >
                                    <MessageCircle size={13} aria-hidden="true" />
                                    Send to Customer
                                  </a>
                                  <a
                                    href={mapUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="py-2 px-3 rounded-xl text-[10px] font-bold flex items-center justify-center gap-1.5 bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 cursor-pointer"
                                  >
                                    <MapPin size={13} aria-hidden="true" />
                                    {validPoint(request) ? "View pickup pin" : "Search address (approximate)"}
                                  </a>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: VENDOR REVIEWS */}
        {activeTab === "vendors" && (
          <div className="space-y-6 text-left animate-fade-in">
            <div className="pb-4 border-b border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900 font-display">Vendor Directory</h2>
                <p className="text-xs text-gray-400 mt-1">Create and approve vendor accounts, manage service areas and access.</p>
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setShowCreateVendor(true)}
                  className="px-4 py-2 bg-brand-green-700 hover:bg-brand-green-800 text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  + Create Vendor Account
                </button>
                <div className="relative font-sans text-xs w-full sm:w-auto">
                  <Search size={14} className="absolute left-3 top-2.5 text-gray-400" />
                  <input
                    type="text"
                    value={vendorSearch}
                    onChange={(e) => setVendorSearch(e.target.value)}
                    placeholder="Search operational vendor..."
                    className="w-full sm:w-auto pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl"
                  />
                </div>
              </div>
            </div>

            {filteredVendors.length === 0 ? (
              <div className="glass-card p-16 rounded-[28px] text-center shadow-lg bg-white/40">
                <Truck className="mx-auto mb-4 text-gray-300" size={36} />
                <h4 className="font-bold text-gray-700 text-sm">No vendors match query</h4>
                <p className="text-sm text-gray-400 mt-1">Refine searchable string triggers.</p>
              </div>
            ) : (
              <div className="glass-card rounded-[28px] overflow-x-auto shadow-xl shadow-slate-100/40">
                <table className="w-full min-w-[900px] text-left text-sm font-sans">
                  <thead className="bg-gray-50 text-xs font-bold text-gray-500 uppercase border-b border-gray-200">
                    <tr>
                      <th className="p-4">Collector identifier</th>
                      <th className="p-4">Owner Profile</th>
                      <th className="p-4 font-display font-medium text-gray-600">Registered codes areas</th>
                      <th className="p-4">Stat Badge</th>
                      <th className="p-4 text-right">Approve / Reject actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredVendors.map(v => {
                      const contact = getProfileForId(v.user_id);
                      return (
                        <tr key={v.id} className="hover:bg-gray-50/50 transition">
                          <td className="p-4">
                            <span className="block font-bold text-gray-800 font-display">{v.business_name}</span>
                            <span className="text-[10px] text-gray-400 font-mono">ID: {v.id.substring(0, 8)}...</span>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <div className="relative shrink-0">
                                <img
                                  src={contact.avatar_url || "/logo-icon.png"}
                                  alt={`${contact.full_name} profile`}
                                  className="w-8 h-8 rounded-full object-cover"
                                />
                                <AvatarUploadButton
                                  userId={v.user_id}
                                  label={`Change DP for ${contact.full_name}`}
                                  onUpdateAvatar={onUpdateAvatar}
                                  compact
                                />
                              </div>
                              <span className="block font-semibold text-gray-800">{contact.full_name}</span>
                            </div>
                            <span className="block text-[10px] text-gray-400 font-mono">{contact.email} • +91 {contact.phone}</span>
                          </td>
                          <td className="p-4 text-xs font-mono text-gray-600 max-w-xs truncate">
                            {v.service_areas.join(", ")}
                          </td>
                          <td className="p-4">
                            <span className={`inline-flex py-0.5 px-2.5 rounded-full text-[9px] font-bold font-mono tracking-wide uppercase ${
                              v.verification_status === "approved" 
                                ? "bg-green-100 text-green-800" 
                                : v.verification_status === "rejected" 
                                  ? "bg-red-100 text-red-800" 
                                  : "bg-amber-100 text-amber-800"
                            }`}>
                              {v.verification_status}
                            </span>
                            {v.rejection_reason && v.verification_status === "rejected" && (
                              <span className="block text-[9.5px] italic text-red-500 mt-1 max-w-[150px] truncate" title={v.rejection_reason}>
                                Reason: {v.rejection_reason}
                              </span>
                            )}
                          </td>

                          <td className="p-4 text-right">
                            <div className="flex justify-end gap-1.5">
                              {v.verification_status !== "approved" && (
                                <button
                                  onClick={() => handleApproveClick(v.id)}
                                  aria-label={`Approve ${v.business_name}`}
                                  className="px-3.5 py-1.5 bg-brand-green-600 hover:bg-brand-green-700 text-white font-bold text-[10px] rounded-lg tracking-wide cursor-pointer"
                                >
                                  Approve
                                </button>
                              )}
                              {v.verification_status !== "rejected" && (
                                <button
                                  onClick={() => setRejectVendorId(v.id)}
                                  aria-label={`Reject ${v.business_name}`}
                                  className="px-3 py-1.5 border border-red-200 text-red-500 hover:bg-red-50 font-bold text-[10px] rounded-lg cursor-pointer"
                                >
                                  Reject Reason
                                </button>
                              )}
                              <button
                                onClick={() => setDeleteTargetUser(v.user_id)}
                                aria-label={`Remove ${v.business_name}`}
                                className="p-2 border border-red-200 text-red-500 hover:bg-red-50 rounded-xl cursor-pointer"
                                title="Delete user"
                              >
                                <Trash size={12} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: CUSTOMER INDIVIDUALS DIRECTORY */}
        {activeTab === "admins" && (
          <section className="text-left space-y-5">
            <h2 className="text-2xl font-bold">Manage Admins</h2>
            <div className="bg-white rounded-2xl border border-gray-200 p-5">
              <h3 className="font-bold">Add an admin</h3>
              <p className="text-sm text-gray-600 mt-1">Ask the person to register as a customer and confirm their email first.</p>
              <input type="search" aria-label="Find a customer" placeholder="Search by name, email or phone" value={adminSearch}
                onChange={e => setAdminSearch(e.target.value)} className="w-full rounded-xl border border-gray-300 p-3 text-sm mt-4" />
              {adminSearch.trim() && <div className="divide-y divide-gray-100">
                {adminCandidates.length === 0 && <p className="text-sm text-gray-600 pt-4">No matching customer found.</p>}
                {adminCandidates.map(p => (
                  <div key={p.id} className="flex items-center justify-between flex-wrap py-4 gap-3">
                    <div className="min-w-0 break-words">
                      <strong>{p.full_name}</strong>
                      <p className="text-sm text-gray-600">{p.email} &middot; {p.phone}</p>
                    </div>
                    <button type="button" className="px-4 py-2 bg-brand-green-700 rounded-xl text-sm font-bold text-white" onClick={() => requestPromotion(p)}>Make Admin</button>
                  </div>
                ))}
              </div>}
            </div>
            <h3 className="font-bold">Current admins</h3>
            <div className="divide-y divide-gray-100 rounded-2xl bg-white px-5 border border-gray-200">
              {localProfiles.filter(p => p.role === "admin").map(p => (
                <div key={p.id} className="flex items-center gap-3 py-4">
                  <ShieldCheck size={20} className="text-brand-green-700 shrink-0" />
                  <div className="min-w-0 break-words">
                    <strong>{p.full_name}{p.id === profile.id && " (you)"}</strong>
                    <p className="text-sm text-gray-600">{p.email}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === "customers" && (
          <div className="space-y-6 text-left animate-fade-in">
            <div className="pb-4 border-b border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900 font-display">Manage Customers</h2>
                <p className="text-xs text-gray-400 mt-1">Search by name, email or phone to manage customer accounts.</p>
              </div>

              <div className="relative font-sans text-xs w-full sm:w-auto">
                <Search size={14} className="absolute left-3 top-2.5 text-gray-400" />
                <input 
                  type="text" 
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="Name, email or phone"
                  className="w-full sm:w-auto pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl"
                />
              </div>
            </div>

            {filteredCustomers.length === 0 ? (
              <div className="glass-card p-16 rounded-[28px] text-center shadow-lg bg-white/40">
                <Users className="mx-auto mb-4 text-gray-300" size={36} />
                <h4 className="font-bold text-gray-700 text-sm">No customers recorded</h4>
                <p className="text-xs text-gray-400 mt-1">Incoming consumer registrations configure indices here.</p>
              </div>
            ) : (
              <div className="glass-card rounded-[28px] overflow-x-auto shadow-xl shadow-slate-100/40">
                <table className="w-full min-w-[800px] text-left text-sm font-sans">
                  <thead className="bg-gray-50 text-xs font-bold text-gray-500 uppercase border-b border-gray-200">
                    <tr>
                      <th className="p-4">Customer profile avatar</th>
                      <th className="p-4 font-display font-medium text-gray-600">Contact records</th>
                      <th className="p-4">Requests pile counts</th>
                      <th className="p-4">Registered Date</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredCustomers.map(customer => {
                      const clientRequestsCount = localRequests.filter(r => r.customer_id === customer.id).length;
                      return (
                        <tr key={customer.id} className="hover:bg-gray-50/50 transition">
                          <td className="p-4 flex items-center gap-2.5">
                            <div className="relative shrink-0">
                              <img
                                className="w-8 h-8 rounded-full object-cover"
                                src={customer.avatar_url || "/logo-icon.png"}
                                alt={`${customer.full_name} profile`}
                              />
                              <AvatarUploadButton
                                userId={customer.id}
                                label={`Change DP for ${customer.full_name}`}
                                onUpdateAvatar={onUpdateAvatar}
                                compact
                              />
                            </div>
                            <span className="font-bold text-gray-800">{customer.full_name}</span>
                          </td>
                          <td className="p-4">
                            <span className="block text-xs font-semibold text-gray-700">{customer.email}</span>
                            <span className="block text-[10.5px] text-gray-500 font-mono">+91 {customer.phone}</span>
                          </td>
                          <td className="p-4">
                            <span className="inline-flex py-0.5 px-2 bg-sky-50 text-sky-800 rounded-full text-xs font-bold font-mono">
                              {clientRequestsCount} requests
                            </span>
                          </td>
                          <td className="p-4 text-xs text-gray-400">
                            {new Date(customer.created_at).toLocaleDateString("en-IN")}
                          </td>
                          <td className="p-4 text-right">
                            <button
                              type="button"
                              onClick={() => requestPromotion(customer)}
                              className="mr-2 rounded-xl bg-brand-green-50 text-brand-green-800 px-3 py-2 text-xs font-bold whitespace-nowrap hover:bg-brand-green-100"
                            >
                              Make Admin
                            </button>
                            <button
                              onClick={() => setDeleteTargetUser(customer.id)}
                              aria-label={`Remove ${customer.full_name}`}
                              className="p-2 border border-red-200 text-red-500 hover:bg-red-50 rounded-xl cursor-pointer inline-flex"
                              title="Ban customer user and details"
                            >
                              <Trash size={12} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </main>

      {/* REJECTION REASON DIALOG POPUP */}
      {rejectVendorId && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => {
            setRejectVendorId(null);
            setRejectError("");
          }}
        >
          <div 
            className="glass-card rounded-[32px] w-full max-w-sm shadow-2xl shadow-slate-900/10 p-6 md:p-8 animate-slide-up text-left border border-white/60"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4 font-display">
              <h3 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                <AlertTriangle className="text-red-600" size={16} /> Specify Application Rejection Reason
              </h3>
              <button
                onClick={() => {
                  setRejectVendorId(null);
                  setRejectError("");
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleRejectSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Rejection reason explanations</label>
                <textarea 
                  required
                  rows={3}
                  value={rejectReasonText}
                  onChange={(e) => setRejectReasonText(e.target.value)}
                  placeholder="E.g. Provided business registration number cannot be verified in Kalyan MMR records. Operational PIN lacks logistic paths."
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs focus:border-red-500 focus:bg-white focus:outline-hidden"
                ></textarea>
                {rejectError && (
                  <p role="alert" className="mt-2 text-xs font-semibold text-red-600">
                    {rejectError}
                  </p>
                )}

              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setRejectVendorId(null);
                    setRejectError("");
                  }}
                  className="px-4 py-2 bg-gray-100 text-gray-500 font-bold text-xs rounded-xl hover:bg-gray-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs rounded-xl shadow-md cursor-pointer"
                >
                  Confirm Rejection Run
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE COLLECTOR ACCOUNT DIALOG */}
      {showCreateCollector && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => setShowCreateCollector(false)}
        >
          <div
            className="glass-card bg-white rounded-[32px] w-full max-w-md max-h-[90vh] overflow-y-auto no-scrollbar shadow-2xl p-6 md:p-8 text-left animate-slide-up"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-5">
              <div>
                <h3 className="font-extrabold text-gray-900 text-base font-display">Create Collector Account</h3>
                <p className="text-xs text-gray-500 mt-1">Create a login account with WhatsApp contact number.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateCollector(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
                aria-label="Close create collector dialog"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateCollectorSubmit} className="space-y-4">
              <div>
                <label htmlFor="create-collector-name" className="block text-xs font-bold text-gray-600 mb-1.5">
                  Collector Name
                </label>
                <input
                  id="create-collector-name"
                  value={createCollectorName}
                  onChange={(event) => setCreateCollectorName(event.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-3 text-sm"
                  placeholder="E.g. Rahul Kumar"
                />
              </div>
              <div>
                <label htmlFor="create-collector-email" className="block text-xs font-bold text-gray-600 mb-1.5">
                  Email Address
                </label>
                <input
                  id="create-collector-email"
                  type="email"
                  value={createCollectorEmail}
                  onChange={(event) => setCreateCollectorEmail(event.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-3 text-sm"
                  placeholder="collector@example.com"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="create-collector-phone" className="block text-xs font-bold text-gray-600 mb-1.5">
                    WhatsApp Number
                  </label>
                  <input
                    id="create-collector-phone"
                    inputMode="numeric"
                    maxLength={10}
                    value={createCollectorPhone}
                    onChange={(event) => setCreateCollectorPhone(event.target.value.replace(/\D/g, ""))}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-3 text-sm font-mono"
                    placeholder="10-digit number"
                  />
                </div>
                <div>
                  <label htmlFor="create-collector-password" className="block text-xs font-bold text-gray-600 mb-1.5">
                    Login Password
                  </label>
                  <input
                    id="create-collector-password"
                    type="password"
                    value={createCollectorPassword}
                    onChange={(event) => setCreateCollectorPassword(event.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-3 text-sm"
                    placeholder="6+ characters"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="create-collector-business" className="block text-xs font-bold text-gray-600 mb-1.5">
                  Business Name
                </label>
                <input
                  id="create-collector-business"
                  value={createCollectorBusiness}
                  onChange={(event) => setCreateCollectorBusiness(event.target.value)}
                  placeholder="E.g. Green City Recyclers"
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="create-collector-areas" className="block text-xs font-bold text-gray-600 mb-1.5">
                  Service Areas
                </label>
                <input
                  id="create-collector-areas"
                  value={createCollectorAreas}
                  onChange={(event) => setCreateCollectorAreas(event.target.value)}
                  placeholder="Delhi, Noida, 110001"
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-3 text-sm"
                />
                <p className="text-[10px] text-gray-400 mt-1">Separate multiple areas with commas.</p>
              </div>
              {createCollectorError && (
                <p role="alert" className="text-xs font-semibold text-red-600">
                  {createCollectorError}
                </p>
              )}
              <button
                type="submit"
                disabled={creating}
                className="w-full py-3 bg-brand-green-700 hover:bg-brand-green-800 text-white font-bold text-sm rounded-xl cursor-pointer"
              >
                Create Collector Account
              </button>
            </form>
          </div>
        </div>
      )}

      {showCreateVendor && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => setShowCreateVendor(false)}
        >
          <div
            className="glass-card bg-white rounded-[32px] w-full max-w-md max-h-[90vh] overflow-y-auto no-scrollbar shadow-2xl p-6 md:p-8 text-left animate-slide-up"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-5">
              <div>
                <h3 className="font-extrabold text-gray-900 text-base font-display">Create Vendor Account</h3>
                <p className="text-xs text-gray-500 mt-1">Create a vendor login account with contact details.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateVendor(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
                aria-label="Close create vendor dialog"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateVendorSubmit} className="space-y-4">
              <div>
                <label htmlFor="create-vendor-name" className="block text-xs font-bold text-gray-600 mb-1.5">Vendor Name</label>
                <input
                  id="create-vendor-name"
                  value={createVendorName}
                  onChange={(event) => setCreateVendorName(event.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-3 text-sm"
                  placeholder="E.g. Green Scrap Traders"
                />
              </div>
              <div>
                <label htmlFor="create-vendor-email" className="block text-xs font-bold text-gray-600 mb-1.5">Email Address</label>
                <input
                  id="create-vendor-email"
                  type="email"
                  value={createVendorEmail}
                  onChange={(event) => setCreateVendorEmail(event.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-3 text-sm"
                  placeholder="vendor@example.com"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="create-vendor-phone" className="block text-xs font-bold text-gray-600 mb-1.5">Phone Number</label>
                  <input
                    id="create-vendor-phone"
                    inputMode="numeric"
                    maxLength={10}
                    value={createVendorPhone}
                    onChange={(event) => setCreateVendorPhone(event.target.value.replace(/\D/g, ""))}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-3 text-sm font-mono"
                    placeholder="10-digit number"
                  />
                </div>
                <div>
                  <label htmlFor="create-vendor-password" className="block text-xs font-bold text-gray-600 mb-1.5">Login Password</label>
                  <input
                    id="create-vendor-password"
                    type="password"
                    value={createVendorPassword}
                    onChange={(event) => setCreateVendorPassword(event.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-3 text-sm"
                    placeholder="6+ characters"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="create-vendor-business" className="block text-xs font-bold text-gray-600 mb-1.5">Business Name</label>
                <input
                  id="create-vendor-business"
                  value={createVendorBusiness}
                  onChange={(event) => setCreateVendorBusiness(event.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-3 text-sm"
                  placeholder="E.g. Green Scrap Traders"
                />
              </div>
              <div>
                <label htmlFor="create-vendor-areas" className="block text-xs font-bold text-gray-600 mb-1.5">Service Areas</label>
                <input
                  id="create-vendor-areas"
                  value={createVendorAreas}
                  onChange={(event) => setCreateVendorAreas(event.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-3 text-sm"
                  placeholder="Delhi, Noida, 110001"
                />
                <p className="text-[10px] text-gray-400 mt-1">Separate multiple areas with commas.</p>
              </div>
              {createVendorError && (
                <p role="alert" className="text-xs font-semibold text-red-600">{createVendorError}</p>
              )}
              <button
                type="submit"
                disabled={creating}
                className="w-full py-3 bg-brand-green-700 hover:bg-brand-green-800 text-white font-bold text-sm rounded-xl cursor-pointer"
              >
                Create Vendor Account
              </button>
            </form>
          </div>
        </div>
      )}

      {promotion && (
        <dialog ref={node => { if (node && !node.open) node.showModal(); }}
          aria-labelledby="promote-title" onCancel={event => { event.preventDefault(); if (!promoting) setPromotion(null); }}
          className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl bg-white text-left text-gray-900 p-6 shadow-xl backdrop:bg-black/50">
          <h2 id="promote-title" className="text-xl font-bold">Grant full admin access?</h2>
          <div className="my-4 p-4 rounded-xl bg-gray-50 break-words">
            <strong>{promotion.full_name}</strong>
            <p className="text-sm">{promotion.email}</p>
            <p className="text-sm">{promotion.phone}</p>
          </div>
          <p className="text-sm text-gray-700">This person will be able to view customer details, manage pickups, change rates, delete records and give others admin access.</p>
          {promotionError && <p role="alert" className="text-sm text-red-700 mt-3">{promotionError}</p>}
          <div className="flex justify-end gap-3 mt-6">
            <button type="button" disabled={promoting} onClick={() => setPromotion(null)} className="px-4 py-2 rounded-xl border border-gray-300">Cancel</button>
            <button type="button" disabled={promoting} onClick={confirmPromotion}
              className="rounded-xl px-4 py-2 bg-brand-green-700 text-white font-bold disabled:opacity-50">
              {promoting ? "Saving..." : "Confirm admin access"}
            </button>
          </div>
        </dialog>
      )}

      {/* CONFIRM DELETE REQUEST ROW MODAL */}
      {deleteTargetRequest && (
        <ConfirmDeleteModal 
          title="Delete pickup request?"
          msg="This permanently removes the pickup request."
          onCancel={() => setDeleteTargetRequest(null)}
          onConfirm={confirmDeleteRequest}
        />
      )}

      {/* CONFIRM DELETE USER DIRECTORY ROW MODAL */}
      {deleteTargetUser && (
        <ConfirmDeleteModal 
          title="Delete user profile?"
          msg="This deletes the profile, linked service record, notifications and customer pickups. The sign-in account remains active."
          onCancel={() => setDeleteTargetUser(null)}
          onConfirm={confirmDeleteUser}
        />
      )}

      {/* INSPECT DETAIL REQUEST PANEL IN ADMIN */}
      {previewRequestDetail && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 font-sans" onClick={() => setPreviewId(null)}>
          <div 
            className="glass-card rounded-[32px] w-full max-w-lg max-h-[90dvh] overflow-y-auto shadow-2xl shadow-slate-900/10 p-6 md:p-10 text-left animate-slide-up border border-white/60"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-5">
              <h3 className="font-extrabold text-gray-900 font-display text-base">
                Pickup #{previewRequestDetail.id}
              </h3>
              <button onClick={() => setPreviewId(null)} className="p-1 px-3 bg-gray-100 border border-gray-200 rounded-xl font-bold text-[10px] text-gray-600 cursor-pointer">
                Close
              </button>
            </div>

            <div className="space-y-4">
              <WhatsAppReport key={previewRequestDetail.id} pickup={previewRequestDetail} />
              <div>
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">Assigned Client Address</span>
                <p className="text-xs font-semibold text-gray-700 font-sans">{previewRequestDetail.address}, {previewRequestDetail.city} ({previewRequestDetail.pincode})</p>
                <a className="text-xs underline text-brand-green-800" href={buildMapUrl(previewRequestDetail)} target="_blank" rel="noreferrer">
                  {validPoint(previewRequestDetail) ? "View pickup pin" : "Search address (approximate)"}
                </a>
              </div>

              <div>
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-2">Pile snaps attached</span>
                {previewRequestDetail.image_urls.length === 0 ? (
                  <div className="bg-gray-50 border border-dashed rounded-2xl h-28 flex flex-col items-center justify-center text-gray-400 text-xs">
                    <Camera size={20} className="mb-1" /> No snapshots attached.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2 max-h-[220px] overflow-y-auto">
                    {previewRequestDetail.image_urls.map((url, idx) => (
                      <div key={idx} className="rounded-xl overflow-hidden border border-gray-100 aspect-video select-none">
                        <img src={url} alt="admin snap preview audit" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// Sub components helpers
interface SidebarNavBtnProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}

function SidebarNavBtn({ active, onClick, icon, label }: SidebarNavBtnProps) {
  return (
    <button
      onClick={onClick}
      className={`
        w-auto md:w-full shrink-0 md:shrink text-left flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all duration-200 cursor-pointer
        ${active 
          ? "bg-brand-green-100 text-brand-green-700 border-l-4 border-brand-green-600" 
          : "text-gray-500 hover:text-gray-800 hover:bg-gray-100"
        }
      `}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function AvatarUploadButton({
  userId,
  label,
  onUpdateAvatar,
  compact = false,
}: {
  userId: string;
  label: string;
  onUpdateAvatar: (userId: string, avatarUrl: string) => Promise<void>;
  compact?: boolean;
}) {
  const inputId = `avatar-upload-${userId}`;

  const handleFile = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    if (file.size > 5 * 1024 * 1024) return;

    const objectUrl = URL.createObjectURL(file);
    try {
      const image = await new Promise<HTMLImageElement>((resolve, reject) => {
        const element = new Image();
        element.onload = () => resolve(element);
        element.onerror = reject;
        element.src = objectUrl;
      });
      const canvas = document.createElement("canvas");
      const size = 512;
      canvas.width = size;
      canvas.height = size;
      const context = canvas.getContext("2d");
      if (!context) return;
      const scale = Math.max(size / image.width, size / image.height);
      const width = image.width * scale;
      const height = image.height * scale;
      context.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
      await onUpdateAvatar(userId, canvas.toDataURL("image/jpeg", 0.82));
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  };

  return (
    <>
      <input
        id={inputId}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => void handleFile(event.target.files?.[0])}
      />
      <label
        htmlFor={inputId}
        title={label}
        aria-label={label}
        className={`absolute -bottom-1 -right-1 flex items-center justify-center bg-brand-green-700 text-white border-2 border-white rounded-full cursor-pointer hover:bg-brand-green-800 ${
          compact ? "w-5 h-5" : "w-8 h-8"
        }`}
      >
        <Camera size={compact ? 10 : 14} aria-hidden="true" />
      </label>
    </>
  );
}

function AnalyticsBlock({ title, wt, accent, percent }: { title: string; wt: string; accent: string; percent: string }) {
  return (
    <div className={`p-4 rounded-2xl border ${accent} flex flex-col justify-between h-28 text-left`}>
      <span className="text-[10px] uppercase font-bold tracking-wider leading-none">{title}</span>
      <div>
        <span className="text-xl font-extrabold block leading-tight">{wt}</span>
        <span className="text-[9px] block text-gray-400 mt-1 font-medium font-sans">Index Share: {percent} of global runs</span>
      </div>
    </div>
  );
}

interface ConfirmDeleteModalProps {
  title: string;
  msg: string;
  onCancel: () => void;
  onConfirm: () => void;
}

function ConfirmDeleteModal({ title, msg, onCancel, onConfirm }: ConfirmDeleteModalProps) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 font-sans" onClick={onCancel}>
      <div 
        className="glass-card rounded-[32px] w-full max-w-sm shadow-2xl shadow-slate-900/10 p-6 md:p-8 text-left animate-slide-up border border-white/60"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 pb-3 border-b border-gray-100 mb-4 text-red-600">
          <AlertTriangle size={24} className="shrink-0" />
          <h3 className="font-extrabold text-gray-900 text-base font-display leading-tight">{title}</h3>
        </div>
        <p className="text-xs text-gray-500 leading-relaxed font-sans mb-6">{msg}</p>
        <div className="flex gap-2 justify-end">
          <button
            onClick={onCancel}
            className="px-4 py-2.5 bg-gray-100 font-bold text-xs text-gray-600 rounded-xl hover:bg-gray-200 cursor-pointer"
          >
            Go Back
          </button>
          <button
            onClick={onConfirm}
            className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs rounded-xl shadow-md cursor-pointer animate-scale"
          >
            Confirm deletion
          </button>
        </div>
      </div>
    </div>
  );
}
