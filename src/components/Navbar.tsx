import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Phone, ArrowRight, MessageCircle, LogOut } from "lucide-react";

interface NavbarProps {
  activeUser: { full_name: string; role: string } | null;
  onNavigateDashboard: () => void;
  onLogout?: () => void;
}

export function Navbar({ activeUser, onNavigateDashboard, onLogout }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/rates", label: "Scrap Rates" },
    { to: "/book", label: "Book Pickup" },
    { to: "/about", label: "About" },
    { to: "/terms", label: "Terms" },
  ];

  const isActive = (to: string) =>
    to === "/" ? location.pathname === "/" : location.pathname.startsWith(to);

  return (
    <header
      className={`sticky top-0 left-0 right-0 z-50 transition-all duration-200 ${
        scrolled
          ? "bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-[0_2px_18px_rgba(10,15,12,0.05)]"
          : "bg-white border-b border-gray-200/80"
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:bg-brand-green-700 focus:text-white focus:rounded-lg focus:text-xs focus:font-bold"
      >
        Skip to main content
      </a>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand logo lockup */}
          <Link to="/" className="flex items-center gap-3 select-none group shrink-0">
            <img
              src="/logo-icon.png"
              alt="Wastedge Global Solutions Private Limited Logo"
              width={74}
              height={56}
              className="w-auto h-10 sm:h-11 object-contain group-hover:scale-[1.03] transition-transform"
            />
            <span className="font-black text-[20px] sm:text-[22px] tracking-[0.06em] leading-none uppercase font-display whitespace-nowrap text-gray-900">
              WASTEDGE
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  aria-current={active ? "page" : undefined}
                  className={`nav-link-underline px-3.5 py-2 text-sm font-semibold transition-colors ${
                    active ? "text-brand-green-700" : "text-gray-700 hover:text-gray-900"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-3 lg:gap-4">
            <a
              href="tel:+919650466229"
              className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 hover:text-brand-green-700 transition-colors px-2 py-1.5"
            >
              <Phone size={14} className="text-brand-green-700 shrink-0" aria-hidden="true" />
              <span className="whitespace-nowrap font-mono">+91 96504 66229</span>
            </a>

            {activeUser ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onNavigateDashboard}
                  className="px-5 py-2.5 text-sm font-bold rounded-xl bg-gray-900 text-white hover:bg-brand-green-700 transition-colors cursor-pointer"
                >
                  Dashboard
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  className="p-2.5 text-red-600 border border-red-200 rounded-xl hover:bg-red-50 transition-colors cursor-pointer"
                  aria-label="Logout"
                  title="Logout"
                >
                  <LogOut size={17} aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  to="/login"
                  className="px-4 py-2.5 text-sm font-bold rounded-xl bg-brand-green-700 text-white hover:bg-brand-green-800 transition-all"
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="md:hidden p-2.5 rounded-xl text-gray-800 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200 shadow-lg animate-slide-down">
          <nav aria-label="Mobile navigation" className="flex flex-col p-4 space-y-1">
            {navLinks.map((link) => {
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  aria-current={active ? "page" : undefined}
                  className={`px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                    active ? "text-brand-green-700 bg-brand-green-50" : "text-gray-800 hover:bg-gray-50"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="my-2 h-px bg-gray-200" />

            <div className="grid grid-cols-2 gap-2 pt-1">
              <a
                href="tel:+919650466229"
                className="flex items-center justify-center gap-2 px-3 py-3 rounded-xl border border-gray-300 text-gray-800 text-xs font-bold hover:bg-gray-50"
              >
                <Phone size={14} className="text-brand-green-700" aria-hidden="true" />
                Call Us
              </a>
              <a
                href="https://wa.me/919650466229"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-3 py-3 rounded-xl border border-brand-green-300 bg-brand-green-50 text-brand-green-800 text-xs font-bold hover:bg-brand-green-100"
              >
                <MessageCircle size={14} className="text-brand-green-700" aria-hidden="true" />
                WhatsApp
              </a>
            </div>

            {activeUser ? (
              <div className="grid grid-cols-2 gap-2 mt-2">
                <button
                  type="button"
                  onClick={onNavigateDashboard}
                  className="px-4 py-3.5 text-center text-sm font-bold rounded-xl bg-gray-900 text-white hover:bg-brand-green-700 transition-colors cursor-pointer"
                >
                  Dashboard
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  className="px-4 py-3.5 text-center text-sm font-bold rounded-xl border border-red-200 text-red-600 bg-red-50 hover:bg-red-100 transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <LogOut size={16} aria-hidden="true" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Link
                  to="/login"
                  className="px-4 py-3 rounded-xl text-sm font-bold text-center text-gray-800 bg-gray-100 hover:bg-gray-200 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/book"
                  className="px-4 py-3 rounded-xl text-sm font-bold text-center bg-brand-green-700 text-white hover:bg-brand-green-800 transition-colors flex items-center justify-center gap-1.5"
                >
                  Book Pickup
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
