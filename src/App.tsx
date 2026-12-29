import React, { useState, useEffect, Suspense, lazy } from "react";
import { Routes, Route, useNavigate, Navigate } from "react-router-dom";
import { Profile, Vendor, PickupRequest, Notification, PickupRequestStatus } from "./types";
import { SEED_CATEGORIES } from "./data";
import { Navbar } from "./components/Navbar";
import { LiveRateTicker } from "./components/LiveRateTicker";
import { Footer } from "./components/Footer";
import { HomePage } from "./components/pages/HomePage";
import { BookPage } from "./components/pages/BookPage";
import { AboutPage } from "./components/pages/AboutPage";
import { TermsPage } from "./components/pages/TermsPage";
import { usePageMeta } from "./hooks/usePageMeta";
import {
  ArrowRight,
  ShieldAlert,
  CheckCircle,
  Info,
  ArrowLeft,
  Home,
  Truck,
} from "lucide-react";
import { createSignupClient, supabase } from "./lib/supabase";

const RatesPage = lazy(() =>
  import("./components/pages/RatesPage").then(({ RatesPage }) => ({ default: RatesPage }))
);
const CustomerDashboard = lazy(() =>
  import("./components/CustomerDashboard").then((m) => ({ default: m.CustomerDashboard }))
);
const VendorDashboard = lazy(() =>
  import("./components/VendorDashboard").then((m) => ({ default: m.VendorDashboard }))
);
const AdminDashboard = lazy(() =>
  import("./components/AdminDashboard").then((m) => ({ default: m.AdminDashboard }))
);

function RouteFallback() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-8">
      <div className="flex flex-col items-center gap-3">
        <img src="/logo-icon.png" alt="Wastedge loading" className="w-12 h-12 object-contain animate-pulse" />
        <p className="text-sm font-semibold text-gray-600">Loading...</p>
      </div>
    </div>
  );
}

interface PublicLayoutProps {
  children: React.ReactNode;
  activeUser: Profile | null;
  onNavigateDashboard: () => void;
  onLogout?: () => void;
}

function PublicLayout({
  children,
  activeUser,
  onNavigateDashboard,
  onLogout,
}: PublicLayoutProps) {
  return (
    <>
      <LiveRateTicker />
      <Navbar activeUser={activeUser} onLogout={onLogout} onNavigateDashboard={onNavigateDashboard} />
      {children}
      <Footer />
    </>
  );
}

// ──────────────────────────────────────────────────────────
// AUTH PAGES (Login / Register)
// ──────────────────────────────────────────────────────────
function LoginPage({
  loginEmail,
  setLoginEmail,
  loginPassword,
  setLoginPassword,
  loginError,
  handleLoginSubmit,
  triggerToast,
  setRegisterRoleField,
  authLoading,
}: any) {
  const navigate = useNavigate();
  usePageMeta(
    "Sign In | Wastedge Global Solutions Private Limited",
    "Sign in to manage your scrap pickup requests and track collector dispatch.",
    "/login"
  );

  return (
    <main id="main-content" className="min-h-screen bg-gray-50 flex flex-col">
      <div className="flex-1 flex items-center justify-center px-4 py-14">
        <div className="bg-white border border-gray-200 rounded-3xl p-8 md:p-10 max-w-md w-full shadow-sm animate-fade-in-up">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex items-center gap-1.5 text-xs text-gray-500 font-bold hover:text-brand-green-700 mb-7 cursor-pointer transition-colors group"
          >
            <ArrowLeft size={15} className="group-hover:-translate-x-1 transition-transform" aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <div className="mb-6">
            <img
              src="/logo-icon.png"
              alt="Wastedge Global Solutions Private Limited Logo"
              className="w-12 h-12 object-contain mb-4"
            />
            <span className="text-[10px] bg-brand-green-50 border border-brand-green-200 text-brand-green-800 px-3 py-1 rounded-full font-bold uppercase tracking-wider inline-block mb-2">
              Sign In
            </span>
            <h1 className="text-3xl font-extrabold text-gray-900 font-display">Welcome Back</h1>
            <p className="text-sm text-gray-600 mt-1">Manage your scrap collections and track pickups.</p>
          </div>

          {loginError && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-xl text-xs font-semibold mb-4 flex gap-2 items-center animate-slide-down">
              <ShieldAlert size={16} className="shrink-0 text-red-600" aria-hidden="true" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label htmlFor="login-email" className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="e.g. customer@wastedge.in"
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3.5 text-sm text-gray-900 placeholder:text-gray-400"
                  />
                </div>
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label htmlFor="login-password" className="block text-xs font-bold text-gray-600 uppercase tracking-wider">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!loginEmail.trim()) {
                          triggerToast("Enter your email address first to reset your password.", "warning");
                          return;
                        }
                        const { error } = await supabase.auth.resetPasswordForEmail(loginEmail.trim());
                        if (error) triggerToast(error.message, "warning");
                        else triggerToast("Password reset link sent to your email.", "info");
                      }}
                      className="text-xs text-brand-green-700 hover:underline font-bold cursor-pointer"
                    >
                      Forgot?
                    </button>
                  </div>
                  <input
                    id="login-password"
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3.5 text-sm text-gray-900"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-4 bg-brand-green-700 hover:bg-brand-green-800 text-white font-bold text-sm rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <span>{authLoading ? "Signing In..." : "Sign In"}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
          </form>

          <p className="text-center text-sm text-gray-600 mt-6">
            Don&apos;t have an account?{" "}
            <button
              type="button"
              onClick={() => {
                setRegisterRoleField("customer");
                navigate("/register");
              }}
              className="font-bold text-brand-green-700 hover:underline cursor-pointer"
            >
              Create one free
            </button>
          </p>
        </div>
      </div>
    </main>
  );
}

function RegisterPage({
  regFullName,
  setRegFullName,
  regEmail,
  setRegEmail,
  regPhone,
  setRegPhone,
  regPassword,
  setRegPassword,
  regBusinessName,
  setRegBusinessName,
  regServiceAreas,
  setRegServiceAreas,
  registrationError,
  handleRegisterSubmit,
  registerRoleField,
  setRegisterRoleField,
  authLoading,
}: any) {
  const navigate = useNavigate();
  usePageMeta(
    "Create Account | Wastedge Global Solutions Private Limited",
    "Register as a customer to schedule doorstep scrap pickups or apply as a verified collection partner.",
    "/register"
  );

  return (
    <main id="main-content" className="min-h-screen bg-gray-50 flex flex-col">
      <div className="flex-1 flex items-center justify-center px-4 py-14">
        <div className="bg-white border border-gray-200 rounded-3xl p-8 md:p-10 max-w-md w-full shadow-sm animate-fade-in-up">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex items-center gap-1.5 text-xs text-gray-500 font-bold hover:text-brand-green-700 mb-7 cursor-pointer transition-colors group"
          >
            <ArrowLeft size={15} className="group-hover:-translate-x-1 transition-transform" aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <div className="mb-5">
            <img
              src="/logo-icon.png"
              alt="Wastedge Global Solutions Private Limited Logo"
              className="w-12 h-12 object-contain mb-4"
            />
            <h1 className="text-3xl font-extrabold text-gray-900 font-display">Create Account</h1>
            <p className="text-sm text-gray-600 mt-1">Sell household scrap or join as a verified collector.</p>
          </div>

          {/* Role selector */}
          <div className="flex gap-2 mb-5 bg-gray-100 p-1.5 rounded-xl border border-gray-200">
            {(["customer", "vendor"] as const).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setRegisterRoleField(role)}
                className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  registerRoleField === role
                    ? "bg-brand-green-700 text-white shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {role === "customer" ? (
                  <>
                    <Home size={14} aria-hidden="true" /> Sell Scrap
                  </>
                ) : (
                  <>
                    <Truck size={14} aria-hidden="true" /> Collect Scrap
                  </>
                )}
              </button>
            ))}
          </div>

          {registrationError && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-xs font-semibold mb-4 flex gap-2 items-center animate-slide-down">
              <ShieldAlert size={14} className="shrink-0" aria-hidden="true" />
              <span>{registrationError}</span>
            </div>
          )}

          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            {[
              { id: "reg-name", label: "Full Name", value: regFullName, onChange: setRegFullName, placeholder: "e.g. Aarav Mehta", type: "text" },
              { id: "reg-email", label: "Email Address", value: regEmail, onChange: setRegEmail, placeholder: "user@example.com", type: "email" },
              {
                id: "reg-phone",
                label: "Mobile Number (+91)",
                value: regPhone,
                onChange: (val: string) => setRegPhone(val.replace(/\D/g, "")),
                placeholder: "10-digit number",
                type: "tel",
                maxLength: 10,
              },
              { id: "reg-password", label: "Password", value: regPassword, onChange: setRegPassword, placeholder: "Minimum 6 characters", type: "password" },
            ].map((f) => (
              <div key={f.id}>
                <label htmlFor={f.id} className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
                  {f.label}
                </label>
                <input
                  id={f.id}
                  type={f.type}
                  required
                  value={f.value}
                  onChange={(e) => f.onChange(e.target.value)}
                  placeholder={f.placeholder}
                  maxLength={f.maxLength}
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3.5 text-sm text-gray-900 placeholder:text-gray-400"
                />
              </div>
            ))}

            {registerRoleField === "vendor" && (
              <div className="p-4 border border-brand-green-200 bg-brand-green-50 rounded-2xl space-y-3 animate-fade-in">
                <span className="text-[10px] font-extrabold text-brand-green-800 uppercase tracking-wider">
                  Collector Agency Details
                </span>
                <div>
                  <label htmlFor="reg-biz" className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
                    Business Name
                  </label>
                  <input
                    id="reg-biz"
                    type="text"
                    required
                    value={regBusinessName}
                    onChange={(e) => setRegBusinessName(e.target.value)}
                    placeholder="e.g. South Delhi Green Recyclers"
                    className="w-full bg-white border border-brand-green-200 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400"
                  />
                </div>
                <div>
                  <label htmlFor="reg-areas" className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">
                    Service PIN Codes (comma separated)
                  </label>
                  <input
                    id="reg-areas"
                    type="text"
                    required
                    value={regServiceAreas}
                    onChange={(e) => setRegServiceAreas(e.target.value)}
                    placeholder="e.g. 110044, 110020"
                    className="w-full bg-white border border-brand-green-200 rounded-xl px-4 py-3 text-sm font-mono text-gray-900"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-4 bg-brand-green-700 hover:bg-brand-green-800 text-white font-bold text-sm rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-60"
            >
              {authLoading
                ? "Creating Account..."
                : `Create ${registerRoleField === "vendor" ? "Collector Account" : "Free Account"}`}
            </button>
          </form>

          <p className="text-center text-sm text-gray-600 mt-6">
            Already have an account?{" "}
            <button type="button" onClick={() => navigate("/login")} className="font-bold text-brand-green-700 hover:underline cursor-pointer">
              Sign In
            </button>
          </p>
        </div>
      </div>
    </main>
  );
}

// ──────────────────────────────────────────────────────────
// MAIN APP
// ──────────────────────────────────────────────────────────
const DashboardLayout = ({ children }: { children: React.ReactNode }) => (
  <div className="min-h-screen bg-gray-50 flex flex-col relative">{children}</div>
);

export default function App() {
  const navigate = useNavigate();

  const [activeUser, setActiveUser] = useState<Profile | null>(null);
  const [authInitialized, setAuthInitialized] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" | "warning"; show: boolean }>({
    message: "",
    type: "success",
    show: false,
  });
  const [registerRoleField, setRegisterRoleField] = useState<"customer" | "vendor">("customer");
  const [authLoading, setAuthLoading] = useState(false);
  const activeUserId = activeUser?.id;

  // Supabase Auth Listener
  useEffect(() => {
    const fetchProfile = async (userId: string) => {
      try {
        const { data: profile, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
        if (error) {
          console.error("Profile restore failed:", error.message);
          setActiveUser(null);
        } else if (profile) {
          setActiveUser(profile);
        } else {
          setActiveUser(null);
        }
      } catch (error) {
        console.error("Profile restore failed:", error);
        setActiveUser(null);
      } finally {
        setAuthInitialized(true);
      }
    };

    const restoreSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error) {
          console.error("Saved login restore failed:", error.message);
          setActiveUser(null);
          setAuthInitialized(true);
        } else if (session?.user) {
          await fetchProfile(session.user.id);
        } else {
          setActiveUser(null);
          setAuthInitialized(true);
        }
      } catch (error) {
        console.error("Saved login restore failed:", error);
        setActiveUser(null);
        setAuthInitialized(true);
      }
    };
    restoreSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setActiveUser(null);
        setAuthInitialized(true);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const triggerToast = (msg: string, type: "success" | "info" | "warning" = "success") => {
    setToast({ message: msg, type, show: true });
    setTimeout(() => setToast((prev) => ({ ...prev, show: false })), 4500);
  };

  // Data states
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const pickupRevision = React.useRef(0);
  const [pickupLoadFailed, setPickupLoadFailed] = useState(false);
  const [requests, setRequests] = useState<PickupRequest[]>([]);
  const [allProfiles, setAllProfiles] = useState<Profile[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);

  // Login states
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Register states
  const [regFullName, setRegFullName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regBusinessName, setRegBusinessName] = useState("");
  const [regServiceAreas, setRegServiceAreas] = useState("");
  const [registrationError, setRegistrationError] = useState("");

  useEffect(() => {
    setPickupLoadFailed(false);
    setRequests([]);
    setAllProfiles([]);
    setVendors([]);
    setNotifications([]);
    if (!activeUserId) return;
    let refreshId = 0;
    const fetchAllData = async () => {
      try {
        const currentRefresh = ++refreshId;
        const revision = pickupRevision.current;
        const [requestsResult, profilesResult, vendorsResult, notificationsResult] = await Promise.allSettled([
          supabase.from("pickup_requests").select("*").order("created_at", { ascending: false }),
          supabase.from("profiles").select("*"),
          supabase.from("vendors").select("*"),
          supabase
            .from("notifications")
            .select("*")
            .eq("user_id", activeUserId)
            .order("created_at", { ascending: false }),
        ]);

        if (refreshId !== currentRefresh) return;
        const results = [
          { name: "pickup requests", result: requestsResult, setter: setRequests },
          { name: "profiles", result: profilesResult, setter: setAllProfiles },
          { name: "vendors", result: vendorsResult, setter: setVendors },
          { name: "notifications", result: notificationsResult, setter: setNotifications },
        ] as const;

        results.forEach(({ name, result, setter }) => {
          if (name === "pickup requests") {
            if (revision !== pickupRevision.current) return;
            setPickupLoadFailed(result.status === "rejected" || !!result.value.error);
          }
          if (result.status === "rejected") {
            console.error(`${name} refresh failed:`, result.reason);
            return;
          }
          const { data, error } = result.value;
          if (error) {
            console.error(`${name} refresh failed:`, error.message);
            return;
          }
          if (name === "profiles" && data) {
            const current = (data as Profile[]).find(p => p.id === activeUserId);
            if (current) setActiveUser(prev => prev?.id === current.id && prev.role !== current.role ? current : prev);
          }
          if (data) setter(data as never);
        });
      } catch (err) {
        console.error("Fetch error:", err);
      }
    };
    fetchAllData();

    const channel = supabase
      .channel("admin-data-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "pickup_requests" }, () => {
        fetchAllData();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, () => {
        fetchAllData();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "vendors" }, () => {
        fetchAllData();
      })
      .subscribe();

    const refreshInterval = window.setInterval(fetchAllData, 5000);
    const refreshOnVisible = () => {
      if (document.visibilityState === "visible") void fetchAllData();
    };
    document.addEventListener("visibilitychange", refreshOnVisible);

    return () => {
      refreshId++;
      window.clearInterval(refreshInterval);
      document.removeEventListener("visibilitychange", refreshOnVisible);
      supabase.removeChannel(channel);
    };
  }, [activeUserId]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    if (!loginEmail.trim() || !loginPassword) {
      setLoginError("Please enter both email and password.");
      return;
    }

    setAuthLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });

      if (error) {
        setLoginError(error.message);
        return;
      }

      let route = "/customer-dashboard";
      if (data.user) {
        const { data: profile, error: profileError } = await supabase.from("profiles").select("*").eq("id", data.user.id).maybeSingle();
        if (profileError) {
          setLoginError("Could not load your profile. Please try again.");
          return;
        }
        let finalProfile: Profile | null = profile;

        if (!finalProfile) {
          const newProfile: Profile = {
            id: data.user.id,
            email: data.user.email || loginEmail.trim(),
            full_name: "User",
            phone: "0000000000",
            role: "customer",
            created_at: new Date().toISOString(),
          };
          const { error: insertError } = await supabase.from("profiles").insert([newProfile]);
          if (insertError) {
            setLoginError("Could not create your profile. Please try again.");
            return;
          }
          finalProfile = newProfile;
        }

        setActiveUser(finalProfile);
        if (finalProfile.role === "admin") route = "/admin-dashboard";
        else if (finalProfile.role === "vendor") route = "/vendor-dashboard";
      }
      triggerToast("Signed in successfully.");
      setLoginPassword("");
      navigate(route);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegistrationError("");
    if (!regFullName.trim() || !regEmail.trim() || !regPhone.trim() || !regPassword) {
      setRegistrationError("All fields are required.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(regPhone.trim())) {
      setRegistrationError("Phone must be a valid 10-digit Indian mobile number.");
      return;
    }
    if (regPassword.length < 6) {
      setRegistrationError("Password must be at least 6 characters.");
      return;
    }

    if (registerRoleField === "vendor") {
      if (!regBusinessName.trim()) {
        setRegistrationError("Business name is required.");
        return;
      }
      const initialCodes = regServiceAreas
        .split(",")
        .map((c) => c.trim())
        .filter((c) => c.length > 0);
      if (initialCodes.length === 0) {
        setRegistrationError("At least one service PIN code is required.");
        return;
      }
    }

    setAuthLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: regEmail.trim(),
        password: regPassword,
      });

      if (error) {
        setRegistrationError(error.message);
        return;
      }

      if (data.user) {
        const { error: profileError } = await supabase.from("profiles").insert([
          {
            id: data.user.id,
            email: regEmail.toLowerCase().trim(),
            full_name: regFullName.trim(),
            phone: regPhone.trim(),
            role: registerRoleField,
          },
        ]);

        if (profileError) {
          setRegistrationError(profileError.message);
          return;
        }

        if (registerRoleField === "vendor") {
          const initialCodes = regServiceAreas
            .split(",")
            .map((c) => c.trim())
            .filter((c) => c.length > 0);
          await supabase.from("vendors").insert([
            {
              user_id: data.user.id,
              business_name: regBusinessName.trim(),
              service_areas: initialCodes,
              verification_status: "pending",
            },
          ]);
        }

        triggerToast(`Account created! Welcome, ${regFullName.trim()}.`);
        navigate(registerRoleField === "vendor" ? "/vendor-dashboard" : "/customer-dashboard");

        setRegFullName("");
        setRegEmail("");
        setRegPhone("");
        setRegPassword("");
        setRegBusinessName("");
        setRegServiceAreas("");
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut({ scope: "local" });
      if (error) {
        triggerToast("Logout failed: " + error.message, "warning");
      }
    } finally {
      setActiveUser(null);
      navigate("/");
    }
  };

  const handleNavigateDashboard = () => {
    if (!activeUser) {
      navigate("/login");
      return;
    }
    if (activeUser.role === "admin") navigate("/admin-dashboard");
    else if (activeUser.role === "vendor") navigate("/vendor-dashboard");
    else navigate("/customer-dashboard");
  };

  const handleCreatePickupRequest = async (payload: any): Promise<PickupRequest | null> => {
    const reqId = "REQ-" + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 1000);
    const now = new Date().toISOString();
    const { guest_name, guest_phone, ...bookingPayload } = payload;
    const requestRecord = {
      id: reqId,
      ...(activeUser
        ? { customer_id: activeUser.id }
        : {
            customer_id: null,
            guest_name,
            guest_phone,
          }),
      ...bookingPayload,
    };
    // Guests can insert but cannot read pickup records under RLS.
    const { error } = await supabase.from("pickup_requests").insert(requestRecord);
    if (error) {
      triggerToast("Error booking: " + error.message, "warning");
      return null;
    }
    const created: PickupRequest = { ...requestRecord, created_at: now, updated_at: now };
    triggerToast("Pickup request scheduled successfully!", "success");
    if (activeUser) {
      pickupRevision.current++;
      setRequests(prev => [created, ...prev.filter(request => request.id !== reqId)]);
    }
    return created;
  };

  const handleCancelRequest = async (requestId: string) => {
    if (!activeUser) return;
    const { error } = await supabase.from("pickup_requests")
      .update({ status: "cancelled" })
      .eq("id", requestId).eq("customer_id", activeUser.id).eq("status", "pending")
      .select("id").single();
    if (error) {
      triggerToast("Could not cancel this pickup. Check its latest status and try again.", "warning");
      return;
    }
    pickupRevision.current++;
    setRequests((prev) => prev.map((r) => (r.id === requestId ? { ...r, status: "cancelled" } : r)));
    triggerToast("Pickup request cancelled.", "info");
  };

  const handleUpdateProfile = async (name: string, phone: string) => {
    if (!activeUser) return false;
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: name.trim(), phone: phone.trim() })
      .eq("id", activeUser.id).select("id").single();
    if (error) {
      triggerToast("Failed to update profile: " + error.message, "warning");
      return false;
    }
    setActiveUser((prev) => (prev ? { ...prev, full_name: name.trim(), phone: phone.trim() } : prev));
    triggerToast("Profile updated successfully.");
    return true;
  };

  const handleUpdateAvatar = async (userId: string, avatarUrl: string) => {
    const { error } = await supabase.from("profiles").update({ avatar_url: avatarUrl }).eq("id", userId);
    if (error) {
      triggerToast("Profile picture update failed: " + error.message, "warning");
      return;
    }
    setAllProfiles((prev) => prev.map((item) => (item.id === userId ? { ...item, avatar_url: avatarUrl } : item)));
    setActiveUser((prev) => (prev?.id === userId ? { ...prev, avatar_url: avatarUrl } : prev));
    triggerToast("Profile picture updated.");
  };

  const handleCreateServiceAccountByAdmin = async (
    accountType: "vendor" | "collector",
    fullName: string,
    email: string,
    phone: string,
    password: string,
    businessName: string,
    serviceAreas: string[]
  ): Promise<boolean> => {
    const accountLabel = accountType === "vendor" ? "Vendor" : "Collector";
    const adminSession = (await supabase.auth.getSession()).data.session;
    if (!adminSession) {
      triggerToast("Admin session expired. Please sign in again.", "warning");
      return false;
    }

    try {
      const { data: signupData, error: signupError } = await createSignupClient().auth.signUp({
        email,
        password,
      });
      if (signupError || !signupData.user) {
        triggerToast(`${accountLabel} account creation failed: ` + (signupError?.message || "Unknown error"), "warning");
        return false;
      }

      if (signupData.user.identities?.length === 0) {
        triggerToast("This email is already registered.", "warning");
        return false;
      }
      const collectorId = signupData.user.id;
      const { data: createdVendor, error: vendorError } = await supabase
        .rpc("register_service_profile", {
          profile_id: collectorId,
          contact_email: email.toLowerCase(),
          contact_name: fullName,
          contact_phone: phone,
          business: businessName,
          areas: serviceAreas,
          kind: accountType,
        })
        .single<Vendor>();

      if (vendorError || !createdVendor) {
        triggerToast(`${accountLabel} service profile failed: ` + (vendorError?.message || "Unknown error"), "warning");
        return false;
      }

      setVendors((prev) => [
        ...prev.filter(v => v.id !== createdVendor.id),
        { ...(createdVendor as Vendor), account_type: accountType },
      ]);
      setAllProfiles((prev) => [
        ...prev.filter(p => p.id !== collectorId),
        {
          id: collectorId,
          email,
          full_name: fullName,
          phone,
          role: "vendor",
          created_at: new Date().toISOString(),
        },
      ]);
      triggerToast(`${accountLabel} account created and ready to use.`);
      return true;
    } catch (error) {
      triggerToast(error instanceof Error ? error.message : "Account creation failed.", "warning");
      return false;
    }
  };

  const handleCreateCollectorByAdmin = (
    fullName: string,
    email: string,
    phone: string,
    password: string,
    businessName: string,
    serviceAreas: string[]
  ) => handleCreateServiceAccountByAdmin(
    "collector",
    fullName,
    email,
    phone,
    password,
    businessName,
    serviceAreas
  );

  const handleCreateVendorByAdmin = (
    fullName: string,
    email: string,
    phone: string,
    password: string,
    businessName: string,
    serviceAreas: string[]
  ) => handleCreateServiceAccountByAdmin(
    "vendor",
    fullName,
    email,
    phone,
    password,
    businessName,
    serviceAreas
  );

  const handleMarkNotificationRead = async (notifId: string) => {
    if (!activeUser) return;
    const { error } = await supabase.from("notifications").update({ is_read: true })
      .eq("id", notifId).eq("user_id", activeUser.id).select("id").single();
    if (error) {
      triggerToast("Could not mark notification as read.", "warning");
      return;
    }
    setNotifications((prev) => prev.map((n) => (n.id === notifId ? { ...n, is_read: true } : n)));
  };

  const handleAssignVendorByAdmin = async (requestId: string, vendorId: string) => {
    const { error } = await supabase
      .from("pickup_requests")
      .update({ vendor_id: vendorId || null, status: vendorId ? "assigned" : "pending" })
      .eq("id", requestId).select("id").single();
    if (error) {
      triggerToast("Assignment failed: " + error.message, "warning");
      return;
    }
    setRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, vendor_id: vendorId || null, status: vendorId ? "assigned" : "pending" } : r))
    );
    triggerToast(vendorId ? "Collector assigned successfully." : "Collector unassigned.");
  };

  const handleUpdateStatusByAdmin = async (requestId: string, status: PickupRequestStatus) => {
    const { error } = await supabase.from("pickup_requests").update(status === "pending" ? { status, vendor_id: null } : { status }).eq("id", requestId).select("id").single();
    if (error) {
      triggerToast("Status update failed: " + error.message, "warning");
      return;
    }
    setRequests((prev) => prev.map((r) => (r.id === requestId ? { ...r, status, vendor_id: status === "pending" ? null : r.vendor_id } : r)));
    triggerToast(`Status updated to ${status}.`);
  };

  const handleDeleteRequestByAdmin = async (requestId: string) => {
    const { error } = await supabase.from("pickup_requests").delete().eq("id", requestId).select("id").single();
    if (error) {
      triggerToast("Delete failed: " + error.message, "warning");
      return;
    }
    setRequests((prev) => prev.filter((r) => r.id !== requestId));
    triggerToast("Request deleted.", "info");
  };

  const handleApproveVendorByAdmin = async (vendorId: string) => {
    const accountType = vendors.find((vendor) => vendor.id === vendorId)?.account_type || "vendor";
    const accountLabel = accountType === "collector" ? "Collector" : "Vendor";
    const { error } = await supabase.from("vendors").update({ verification_status: "approved", rejection_reason: null }).eq("id", vendorId).select("id").single();
    if (error) {
      triggerToast("Approval failed: " + error.message, "warning");
      return;
    }
    setVendors((prev) => prev.map((v) => (v.id === vendorId ? { ...v, verification_status: "approved", rejection_reason: null } : v)));
    triggerToast(`${accountLabel} approved.`);
  };

  const handleRejectVendorByAdmin = async (vendorId: string, reason: string) => {
    const accountType = vendors.find((vendor) => vendor.id === vendorId)?.account_type || "vendor";
    const accountLabel = accountType === "collector" ? "Collector" : "Vendor";
    const { error } = await supabase
      .from("vendors")
      .update({ verification_status: "rejected", rejection_reason: reason })
      .eq("id", vendorId).select("id").single();
    if (error) {
      triggerToast("Rejection failed: " + error.message, "warning");
      return;
    }
    setVendors((prev) =>
      prev.map((v) => (v.id === vendorId ? { ...v, verification_status: "rejected", rejection_reason: reason } : v))
    );
    triggerToast(`${accountLabel} rejected.`, "info");
  };

  const handlePromoteCustomer = async (customer: Profile) => {
    if (activeUser?.role !== "admin" || customer.role !== "customer" || customer.id === activeUser.id) {
      throw new Error("Only an admin can promote a customer.");
    }
    const { data, error } = await supabase.rpc("promote_customer_to_admin", {
      target_id: customer.id,
      expected_email: customer.email,
    });
    if (error?.code === "PGRST202") {
      throw new Error("Run ADMIN_PROMOTION_SETUP.sql once in Supabase to enable this feature.");
    }
    if (error?.code === "P0001") {
      throw new Error("Check that the customer has confirmed this email and is still eligible. Refresh the list before retrying.");
    }
    if (error || data !== customer.id) {
      throw new Error("Could not confirm the role change. Refresh the list and check your admin access.");
    }
    setAllProfiles(prev => prev.map(p => p.id === customer.id ? { ...p, role: "admin" } : p));
    triggerToast(customer.full_name + " is now an admin.");
  };

  const handleDeleteUserByAdmin = async (userId: string) => {
    const { error } = await supabase.from("profiles").delete().eq("id", userId).select("id").single();
    if (error) {
      triggerToast("User deletion failed: " + error.message, "warning");
      return;
    }
    setAllProfiles((prev) => prev.filter((p) => p.id !== userId));
    setVendors(prev => prev.filter(v => v.user_id !== userId));
    setRequests(prev => prev.filter(r => r.customer_id !== userId));
    triggerToast("Profile removed.", "info");
  };

  if (!authInitialized) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm font-bold text-gray-600">
          <span className="w-5 h-5 border-2 border-brand-green-700 border-t-transparent rounded-full animate-spin" />
          Restoring your saved login...
        </div>
      </div>
    );
  }

  return (
    <div className="antialiased">
      {/* Global Toast */}
      {toast.show && (
        <div role="status" aria-live="polite" className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] max-w-sm w-full px-4 animate-slide-down">
          <div
            className={`p-4 rounded-2xl shadow-xl flex gap-3 text-sm font-semibold items-center ${
              toast.type === "success"
                ? "bg-brand-green-700 text-white"
                : toast.type === "warning"
                  ? "bg-red-600 text-white"
                  : "bg-gray-900 text-white"
            }`}
          >
            {toast.type === "success" && <CheckCircle size={18} className="shrink-0" aria-hidden="true" />}
            {toast.type === "warning" && <ShieldAlert size={18} className="shrink-0" aria-hidden="true" />}
            {toast.type === "info" && <Info size={18} className="shrink-0" aria-hidden="true" />}
            <p className="flex-1 leading-snug text-sm">{toast.message}</p>
          </div>
        </div>
      )}

      <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* Public pages */}
          <Route
            path="/"
            element={
              <PublicLayout activeUser={activeUser} onNavigateDashboard={handleNavigateDashboard} onLogout={handleLogout}>
                <HomePage />
              </PublicLayout>
            }
          />
          <Route
            path="/book"
            element={
              <PublicLayout activeUser={activeUser} onNavigateDashboard={handleNavigateDashboard} onLogout={handleLogout}>
                <BookPage
                  activeUser={activeUser}
                  db={{ requests, vendors, profiles: allProfiles }}
                  onInstantDirectBooking={handleCreatePickupRequest}
                />
              </PublicLayout>
            }
          />
          <Route path="/about" element={<PublicLayout activeUser={activeUser} onNavigateDashboard={handleNavigateDashboard} onLogout={handleLogout}><AboutPage /></PublicLayout>} />
          <Route path="/rates" element={<PublicLayout activeUser={activeUser} onNavigateDashboard={handleNavigateDashboard} onLogout={handleLogout}><RatesPage /></PublicLayout>} />
          <Route path="/terms" element={<PublicLayout activeUser={activeUser} onNavigateDashboard={handleNavigateDashboard} onLogout={handleLogout}><TermsPage /></PublicLayout>} />

          {/* Auth pages */}
          <Route
            path="/login"
            element={
              activeUser ? (
                <Navigate
                  to={
                    activeUser.role === "admin"
                      ? "/admin-dashboard"
                      : activeUser.role === "vendor"
                        ? "/vendor-dashboard"
                        : "/customer-dashboard"
                  }
                  replace
                />
              ) : (
                <PublicLayout activeUser={activeUser} onNavigateDashboard={handleNavigateDashboard} onLogout={handleLogout}>
                  <LoginPage
                    loginEmail={loginEmail}
                    setLoginEmail={setLoginEmail}
                    loginPassword={loginPassword}
                    setLoginPassword={setLoginPassword}
                    loginError={loginError}
                    handleLoginSubmit={handleLoginSubmit}
                    triggerToast={triggerToast}
                    setRegisterRoleField={setRegisterRoleField}
                    authLoading={authLoading}
                  />
                </PublicLayout>
              )
            }
          />
          <Route
            path="/register"
            element={
              <PublicLayout activeUser={activeUser} onNavigateDashboard={handleNavigateDashboard} onLogout={handleLogout}>
                <RegisterPage
                  regFullName={regFullName}
                  setRegFullName={setRegFullName}
                  regEmail={regEmail}
                  setRegEmail={setRegEmail}
                  regPhone={regPhone}
                  setRegPhone={setRegPhone}
                  regPassword={regPassword}
                  setRegPassword={setRegPassword}
                  regBusinessName={regBusinessName}
                  setRegBusinessName={setRegBusinessName}
                  regServiceAreas={regServiceAreas}
                  setRegServiceAreas={setRegServiceAreas}
                  registrationError={registrationError}
                  handleRegisterSubmit={handleRegisterSubmit}
                  registerRoleField={registerRoleField}
                  setRegisterRoleField={setRegisterRoleField}
                  authLoading={authLoading}
                />
              </PublicLayout>
            }
          />

          {/* Protected dashboards */}
          <Route
            path="/customer-dashboard"
            element={
              activeUser && (activeUser.role === "customer" || activeUser.role === "admin") ? (
                <DashboardLayout>
                  <CustomerDashboard
                    key={activeUser.id}
                    pickupLoadFailed={pickupLoadFailed}
                    vendors={vendors}
                    profile={activeUser}
                    requests={requests}
                    categories={SEED_CATEGORIES}
                    notifications={notifications}
                    allProfiles={allProfiles}
                    onLogout={handleLogout}
                    onCreateRequest={handleCreatePickupRequest}
                    onCancelRequest={handleCancelRequest}
                    onUpdateProfile={handleUpdateProfile}
                    onMarkNotificationRead={handleMarkNotificationRead}
                  />
                </DashboardLayout>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/vendor-dashboard"
            element={
              activeUser && (activeUser.role === "vendor" || activeUser.role === "admin") ? (
                <DashboardLayout>
                  <VendorDashboard
                    profile={activeUser}
                    requests={requests}
                    categories={SEED_CATEGORIES}
                    notifications={notifications}
                    allProfiles={allProfiles}
                    onLogout={handleLogout}
                    onCreateRequest={handleCreatePickupRequest}
                    onCancelRequest={handleCancelRequest}
                    onUpdateProfile={handleUpdateProfile}
                    onMarkNotificationRead={handleMarkNotificationRead}
                    onSwitchToCustomer={() => navigate("/customer-dashboard")}
                  />
                </DashboardLayout>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/admin-dashboard"
            element={
              activeUser && activeUser.role === "admin" ? (
                <DashboardLayout>
                  <AdminDashboard
                    profile={activeUser}
                    profiles={allProfiles}
                    vendors={vendors}
                    requests={requests}
                    categories={SEED_CATEGORIES}
                    onLogout={handleLogout}
                    onAssignVendor={handleAssignVendorByAdmin}
                    onUpdateStatusByAdmin={handleUpdateStatusByAdmin}
                    onDeleteRequest={handleDeleteRequestByAdmin}
                    onApproveVendor={handleApproveVendorByAdmin}
                    onRejectVendor={handleRejectVendorByAdmin}
                    onPromoteCustomer={handlePromoteCustomer}
                    onDeleteUser={handleDeleteUserByAdmin}
                    onUpdateAvatar={handleUpdateAvatar}
                    onCreateCollector={handleCreateCollectorByAdmin}
                    onCreateVendor={handleCreateVendorByAdmin}
                  />
                </DashboardLayout>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </div>
  );
}
