import React, { useState } from "react";
import { Link } from "react-router-dom";
import { PhoneCall, Instagram, Linkedin, Facebook, Youtube, Share2 } from "lucide-react";

const whatsapp = "https://wa.me/919650466229";
const networks = [
  { label: "Instagram", icon: Instagram, href: "https://www.instagram.com/" },
  { label: "LinkedIn", icon: Linkedin, href: "https://www.linkedin.com/" },
  { label: "Facebook", icon: Facebook, href: "https://www.facebook.com/" },
  { label: "YouTube", icon: Youtube, href: "https://www.youtube.com/" },
];

const tile = "grid place-items-center size-10 sm:size-[47px] rounded-[16px] border border-white/20 bg-[#3d3d3d] hover:bg-[#525252] transition-colors";
const bubble = "grid place-items-center size-12 xl:size-[60px] rounded-full shadow-lg transition hover:brightness-90 motion-safe:hover:-translate-y-0.5";

function WhatsAppIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3.5 17.2A10 10 0 1 1 7 20.7L2 22z" stroke="currentColor" strokeWidth="1.9" />
      <path fill="currentColor" d="M8 6.6c-.8 0-1.7 1.4-1.7 2.6 0 2.8 4.8 8.1 8.8 8.1 1.4 0 2.7-1 2.7-2.5 0-.4-2.8-1.7-3.1-1.6-.4.1-1.1 1.5-1.5 1.4-1.6-.6-3.1-2-3.8-3.4-.2-.4 1.2-1.2 1-1.9l-1-2.4C9.2 6.5 8.5 6.6 8 6.6Z" />
    </svg>
  );
}

export function Footer() {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Wastedge Global Solutions", url });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copy this link to share Wastedge", url);
    }
  }

  return (
    <footer className="bg-[#262626] text-[#f7f7f7] px-4 sm:px-8 md:px-20 xl:px-[100px] pt-14 sm:pt-20 xl:pt-[clamp(6rem,7.8vw,9.375rem)] pb-32 md:pb-20 xl:pb-[clamp(6rem,7.8vw,9.375rem)]">
      <div className="mx-auto max-w-[1720px] text-sm lg:text-base 2xl:text-lg leading-normal">
        <div className="flex flex-col md:flex-row justify-between gap-10 pb-12 lg:pb-20 2xl:pb-[100px]">
          <div className="space-y-5">
            <Link to="/" aria-label="Wastedge home" className="flex w-fit items-center gap-2 h-[60px]">
              <img src="/logo-icon.png" alt="" className="w-16 brightness-0 invert" />
              <span className="font-display font-extrabold text-[23px] tracking-tight leading-none">
                WASTEDGE
                <span className="block text-[10px] tracking-[0.14em] mt-1">GLOBAL SOLUTIONS</span>
              </span>
            </Link>

            <div className="flex flex-wrap gap-2 sm:gap-[15px]">
              {networks.map(({ label, icon: Icon, href }) => (
                <a key={label} href={href} aria-label={label} target="_blank" rel="noopener noreferrer" className={tile}>
                  <Icon size={24} aria-hidden="true" />
                </a>
              ))}
              <a href={whatsapp} aria-label="WhatsApp Wastedge" target="_blank" rel="noopener noreferrer" className={tile}>
                <WhatsAppIcon size={25} />
              </a>
              <button type="button" onClick={share} aria-label="Share Wastedge" className={tile}>
                <Share2 size={24} aria-hidden="true" />
              </button>
            </div>

            <p>Customer Support Available <span className="whitespace-nowrap">8:30 AM &ndash; 7:30 PM</span></p>
            <a
              href={whatsapp + "?text=" + encodeURIComponent("Hi Wastedge, please call me back about a scrap pickup.")}
              target="_blank" rel="noopener noreferrer"
              aria-label="Request a callback via WhatsApp"
              className="inline-flex items-center gap-2.5 rounded-[17px] bg-[#3d3d3d] border border-white/20 px-4 py-2.5 text-sm 2xl:text-base leading-6 font-semibold hover:bg-[#525252] transition-colors"
            >
              <PhoneCall size={19} aria-hidden="true" />
              Request a callback
            </a>
          </div>

          <address className="not-italic md:w-[45%] lg:w-auto">
            <strong className="block">Registered Address</strong>
            Wastedge Global Solutions Pvt Ltd<br />
            B-4, Hari Nagar Part-2, Badarpur,<br />
            South Delhi - 110044
            <strong className="block mt-2">Correspondence Address</strong>
            B-4, Hari Nagar Part-2, Badarpur,<br />
            South Delhi - 110044
          </address>
        </div>

        <nav aria-label="Footer links" className="border-t-2 border-[#9ca3af] pt-8 lg:pt-12 flex flex-wrap justify-center gap-x-5 gap-y-3 text-[13px] sm:text-sm lg:text-base 2xl:text-lg">
          <span className="w-full text-center sm:w-auto">&copy; {new Date().getFullYear()} Wastedge</span>
          <Link to="/terms" className="hover:underline">Terms of Service</Link>
          <Link to="/about" className="hover:underline">About Us</Link>
          <a href="mailto:info@wastedge.in" className="hover:underline">Contact Us</a>
        </nav>
      </div>

      <div className="fixed right-4 bottom-5 xl:right-[30px] xl:bottom-[30px] z-40 hidden md:flex flex-col gap-[15px]">
        <button type="button" onClick={share} aria-label="Share Wastedge" className={bubble + " bg-[#00d983]"}>
          <Share2 size={29} aria-hidden="true" />
        </button>
        <a href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp Wastedge" className={bubble + " bg-[#25d366]"}>
          <WhatsAppIcon size={33} />
        </a>
        <a href="tel:+919650466229" aria-label="Call Wastedge" className={bubble + " bg-[#00d983]"}>
          <PhoneCall size={28} aria-hidden="true" />
        </a>
      </div>
      <div role="status" className="fixed bottom-28 md:bottom-8 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
        {copied && <span className="rounded-xl bg-white text-gray-900 shadow-lg px-4 py-2">Link copied</span>}
      </div>
    </footer>
  );
}
