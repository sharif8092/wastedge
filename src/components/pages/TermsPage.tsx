import React from "react";
import { Mail, Phone, FileText } from "lucide-react";
import { usePageMeta } from "../../hooks/usePageMeta";
import { ScrollReveal } from "../motion/ScrollReveal";

export function TermsPage() {
  usePageMeta(
    "Terms of Service & Privacy Policy | Wastedge Global Solutions Private Limited",
    "Read the Terms of Service and Privacy Policy for doorstep scrap collection and recycling services provided by Wastedge Global Solutions Private Limited",
    "/terms"
  );

  const sections = [
    {
      title: "1. Acceptance of Terms",
      content:
        "By accessing and using Wastedge Global Solutions Private Limited's services, you accept and agree to be bound by the terms and provisions of this agreement. When using specific Wastedge Global Solutions Private Limited pickup services, you are also subject to any posted guidelines applicable to those services.",
    },
    {
      title: "2. Service Description",
      content:
        "Wastedge Global Solutions Private Limited provides an online platform connecting households and businesses with verified scrap collectors. Services include doorstep scrap collection, transparent price estimates, calibrated digital weighing, and instant payout via UPI or cash.",
    },
    {
      title: "3. User Responsibilities",
      content:
        "Users agree to provide accurate and complete information when scheduling pickups. Scrap items offered for pickup must be legally owned by the user or an authorized representative. Misrepresentation of material type or condition may result in adjusted on-site pricing.",
    },
    {
      title: "4. Pricing and Payment",
      content:
        "All rates displayed on our platform are indicative benchmarks based on prevailing market conditions and are subject to change without prior notice. Final settlement is calculated on-site using digital weighing scales, and payment is made before the collector departs. No advance payment is required from users.",
    },
    {
      title: "5. Collector Conduct",
      content:
        "All Wastedge Global Solutions Private Limited collectors are verified, trained, and equipped with digital weighing equipment. Collectors maintain professional conduct, provide identification upon request, and complete assigned pickups promptly.",
    },
    {
      title: "6. Cancellation Policy",
      content:
        "Users may cancel a scheduled pickup before the collector is dispatched. Repeated last-minute cancellations without valid reason may result in temporary booking restrictions.",
    },
    {
      title: "7. Environmental Commitment",
      content:
        "Wastedge Global Solutions Private Limited is committed to responsible material recovery. Collected recyclables and appliances are routed to authorized processing partners in accordance with applicable environmental regulations.",
    },
    {
      title: "8. Limitation of Liability",
      content:
        "Wastedge Global Solutions Private Limited shall not be liable for any indirect, incidental, special, or consequential damages arising from use of the platform. Total liability for any claim shall not exceed the payout value of the relevant transaction.",
    },
    {
      title: "9. Privacy Policy",
      content:
        "We collect personal details including name, phone number, email address, and pickup address solely to coordinate scrap pickups, issue receipts, and provide customer support. We do not sell your personal information to third parties.",
    },
    {
      title: "10. Modifications to Terms",
      content:
        "Wastedge Global Solutions Private Limited may update these terms periodically. Updates will be published on this page, and continued use of our services constitutes acceptance of the revised terms.",
    },
    {
      title: "11. Governing Law",
      content:
        "These terms are governed by the laws of India. Any disputes arising from or relating to these terms shall be subject to the exclusive jurisdiction of courts in New Delhi, India.",
    },
  ];

  return (
    <main id="main-content" className="bg-white min-h-screen font-sans text-gray-900">
      {/* Editorial Header */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 border-b border-gray-200 bg-eco-grid">
        <div className="max-w-4xl mx-auto animate-fade-in-up">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-brand-green-700 mb-3">
            <FileText size={14} aria-hidden="true" />
            <span>Legal &amp; Compliance • Effective December 2026</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 font-display tracking-[-0.03em]">
            Terms &amp; <span className="text-brand-green-700">Privacy Policy</span>
          </h1>
          <p className="text-gray-600 mt-3 max-w-2xl leading-relaxed text-base sm:text-lg">
            Please review these service terms before scheduling doorstep scrap or appliance pickup with Wastedge Global Solutions Private Limited
          </p>
        </div>
      </section>

      {/* Architectural Clause List */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="divide-y divide-gray-200 border-y border-gray-200">
          {sections.map((section, idx) => (
            <ScrollReveal key={section.title} delay={Math.min(idx % 5, 4) * 50}>
              <article className="py-6 sm:py-8 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-8">
                <div className="sm:col-span-4">
                  <span className="text-[11px] font-mono font-bold text-brand-green-700 block mb-1">
                    CLAUSE {String(idx + 1).padStart(2, "0")}
                  </span>
                  <h2 className="text-base sm:text-lg font-bold text-gray-900">{section.title.replace(/^\d+\.\s*/, "")}</h2>
                </div>
                <p className="sm:col-span-8 text-gray-600 leading-relaxed text-sm sm:text-base">{section.content}</p>
              </article>
            </ScrollReveal>
          ))}
        </div>

        {/* Contact Card */}
        <ScrollReveal className="mt-12">
          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h3 className="font-extrabold text-gray-900 text-xl font-display mb-1.5">Questions about our terms or privacy?</h3>
              <p className="text-gray-600 text-sm">
                Reach our compliance and support desk at Wastedge Global Solutions Private Limited
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <a
                href="mailto:legal@wastedge.in"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-white border border-gray-300 text-gray-900 rounded-xl text-sm font-bold hover:border-brand-green-600 transition-colors"
              >
                <Mail size={16} className="text-brand-green-700" aria-hidden="true" />
                <span>legal@wastedge.in</span>
              </a>
              <a
                href="tel:+919650466229"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-white border border-gray-300 text-gray-900 rounded-xl text-sm font-bold hover:border-brand-green-600 transition-colors"
              >
                <Phone size={16} className="text-brand-green-700" aria-hidden="true" />
                <span>+91 96504 66229</span>
              </a>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </main>
  );
}
