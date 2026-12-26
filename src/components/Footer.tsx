import React from "react";
import { Link } from "react-router-dom";
import { Phone, MapPin, Mail, ArrowRight, MessageCircle, CheckCircle2, FileText, Cpu, Wrench, Package, ShieldCheck } from "lucide-react";

export function Footer() {
  const currentYear = new Date().getFullYear();

  const categories = [
    { icon: FileText, label: "Paper & Cardboard", to: "/rates" },
    { icon: Package, label: "Plastic & Packaging", to: "/rates" },
    { icon: Wrench, label: "Metal Scrap", to: "/rates" },
    { icon: Cpu, label: "IT & E-Waste", to: "/rates" },
    { icon: ShieldCheck, label: "Home Appliances", to: "/rates" },
  ];

  const commitments = [
    "Calibrated Digital Weighing",
    "Verified Pickup Crew",
    "Instant UPI or Cash Payout",
    "Free Doorstep Pickup (Delhi NCR)",
  ];

  return (
    <footer className="bg-gray-900 text-gray-300 border-t border-gray-200">
      {/* Crisp Architectural Pre-Footer CTA */}
      <div className="bg-white border-b border-gray-200 py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl">
            <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-brand-green-700 block mb-2">
              Doorstep Collection — Delhi NCR
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 font-display tracking-tight leading-tight">
              Ready to schedule a pickup?
            </h2>
            <p className="text-gray-600 text-sm sm:text-base mt-2">
              Support desk open daily from 8:30 AM to 7:30 PM. Transparent rates, digital scales, instant payout.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/book"
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-brand-green-700 hover:bg-brand-green-800 text-white font-bold text-sm rounded-xl transition-all"
            >
              <img src="/icons/schedule-pickup-3d.svg" alt="" aria-hidden="true" className="w-5 h-5 object-contain" />
              <span>Schedule a Pickup</span>
              <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
            </Link>
            <a
              href="tel:+919650466229"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-white border border-gray-300 text-gray-900 font-bold text-sm rounded-xl hover:border-gray-900 transition-colors font-mono"
            >
              <Phone size={15} className="text-brand-green-700" aria-hidden="true" />
              <span>+91 96504 66229</span>
            </a>
            <a
              href="https://wa.me/919650466229"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-gray-50 border border-gray-300 text-gray-900 font-bold text-sm rounded-xl hover:border-brand-green-700 hover:text-brand-green-800 transition-colors"
            >
              <MessageCircle size={15} className="text-brand-green-700" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Dark Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand & Registered Office */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <img
              src="/logo-icon.png"
              alt="Wastedge Global Solutions PVT. LTD. Logo"
              className="w-auto h-10 object-contain"
            />
            <div>
              <div className="font-extrabold text-sm text-white font-display leading-tight">
                Wastedge Global Solutions PVT. LTD.
              </div>
              <div className="text-[10px] font-bold tracking-widest uppercase text-brand-green-400 mt-0.5">
                Rethink • Recover • Regenerate
              </div>
            </div>
          </div>
          <p className="text-sm text-gray-400 leading-relaxed">
            Responsible scrap and end-of-life appliance recovery for homes and commercial teams across Delhi NCR.
          </p>
          <div className="space-y-2.5 text-sm pt-1">
            <div className="flex items-start gap-2.5 text-gray-300">
              <MapPin size={15} className="mt-0.5 shrink-0 text-brand-green-400" aria-hidden="true" />
              <span>B-4, Hari Nagar Part-2, Badarpur, South Delhi - 110044</span>
            </div>
            <a href="tel:+919650466229" className="flex items-center gap-2.5 text-gray-300 hover:text-white transition-colors font-mono">
              <Phone size={15} className="shrink-0 text-brand-green-400" aria-hidden="true" />
              <span>+91 96504 66229</span>
            </a>
            <a href="mailto:info@wastedge.in" className="flex items-center gap-2.5 text-gray-300 hover:text-white transition-colors">
              <Mail size={15} className="shrink-0 text-brand-green-400" aria-hidden="true" />
              <span>info@wastedge.in</span>
            </a>
          </div>
        </div>

        {/* Navigation */}
        <div className="space-y-3">
          <h3 className="text-white font-bold text-xs uppercase tracking-widest">Navigation</h3>
          <ul className="space-y-2.5 text-sm">
            {[
              { to: "/", label: "Home" },
              { to: "/rates", label: "Live Scrap Rates" },
              { to: "/book", label: "Book Doorstep Pickup" },
              { to: "/about", label: "About Wastedge" },
              { to: "/terms", label: "Terms & Privacy" },
            ].map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="text-gray-400 hover:text-white transition-colors">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Material Streams */}
        <div className="space-y-3">
          <h3 className="text-white font-bold text-xs uppercase tracking-widest">Material Streams</h3>
          <ul className="space-y-2.5 text-sm">
            {categories.map((cat) => {
              const Icon = cat.icon;
              return (
                <li key={cat.label}>
                  <Link
                    to={cat.to}
                    className="flex items-center gap-2.5 text-gray-400 hover:text-white transition-colors"
                  >
                    <Icon size={15} className="text-brand-green-400 shrink-0" aria-hidden="true" />
                    <span>{cat.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Operational Standards */}
        <div className="space-y-3">
          <h3 className="text-white font-bold text-xs uppercase tracking-widest">Service Standards</h3>
          <ul className="space-y-2.5 text-sm text-gray-300">
            {commitments.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-brand-green-400 shrink-0" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10 py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-gray-400">
          <p>© {currentYear} Wastedge Global Solutions PVT. LTD. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/terms" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
