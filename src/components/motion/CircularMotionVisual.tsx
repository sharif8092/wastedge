import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

const STORY_PHASES = [
  { label: "Rethink", caption: "Sorting household scrap & e-waste" },
  { label: "Recover", caption: "Calibrated doorstep weighing & pickup" },
  { label: "Regenerate", caption: "Responsible circular material recovery" },
];

export function CircularMotionVisual() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [phaseIdx, setPhaseIdx] = useState(0);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || typeof svg.pauseAnimations !== "function") return;
    if (isPlaying) svg.unpauseAnimations();
    else svg.pauseAnimations();
  }, [isPlaying]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setIsPlaying(false);
      return;
    }
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setIsPlaying(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setPhaseIdx((prev) => (prev + 1) % STORY_PHASES.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  const phase = STORY_PHASES[phaseIdx];
  const playState = isPlaying ? "running" : "paused";

  return (
    <div className="relative rounded-2xl bg-gradient-to-br from-[#f8fdf9] via-[#effaf3] to-[#e4f7eb] border border-brand-green-100 overflow-hidden">
      {/* Subtle ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(76,201,111,0.18),transparent_62%)]"
      />

      {/* Play / Pause video-style control */}
      <button
        type="button"
        onClick={() => setIsPlaying((p) => !p)}
        aria-label={isPlaying ? "Pause circular animation" : "Play circular animation"}
        className="absolute top-3 right-3 z-20 inline-flex items-center justify-center w-8 h-8 rounded-xl bg-white/85 hover:bg-white border border-brand-green-200/80 text-brand-green-800 shadow-xs backdrop-blur-sm transition-colors cursor-pointer"
      >
        {isPlaying ? <Pause size={12} aria-hidden="true" /> : <Play size={12} aria-hidden="true" />}
      </button>

      {/* Live 60fps Looping 3D Isometric Circular Recycling Animation */}
      <div className="relative h-52 w-full flex items-center justify-center px-4 pt-2 pb-10">
        <svg
          ref={svgRef}
          viewBox="0 0 260 190"
          fill="none"
          role="img"
          aria-label="Animated circular economy recycling emblem showing an orbiting emerald ring around a floating leaf"
          className="w-full h-full max-w-[270px] overflow-visible"
        >
          <defs>
            <radialGradient id="cmShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0A2E17" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#0A2E17" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="cmCoreGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#4CC96F" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#4CC96F" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="cmLeafMain" x1="15%" y1="5%" x2="85%" y2="95%">
              <stop offset="0%" stopColor="#5CD67E" />
              <stop offset="48%" stopColor="#1F9A45" />
              <stop offset="100%" stopColor="#104923" />
            </linearGradient>
            <linearGradient id="cmLeafDark" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1B8C3B" />
              <stop offset="100%" stopColor="#0B3318" />
            </linearGradient>
            <linearGradient id="cmRingStroke" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#87DF9F" />
              <stop offset="50%" stopColor="#28AC4D" />
              <stop offset="100%" stopColor="#87DF9F" />
            </linearGradient>
            <linearGradient id="cmSheen" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <clipPath id="cmLeafClip">
              <path d="M130 116 C97 104 86 64 113 28 C148 46 161 84 130 116 Z" />
            </clipPath>
            <path
              id="cmOrbitPath"
              d="M 52 110 A 78 36 0 1 0 208 110 A 78 36 0 1 0 52 110"
            />
          </defs>

          {/* Ground Breathing Shadow */}
          <ellipse
            cx="130"
            cy="160"
            rx="78"
            ry="15"
            fill="url(#cmShadow)"
            className="eco-shadow-pulse"
            style={{ animationPlayState: playState, transformOrigin: "130px 160px" }}
          />

          {/* Soft Core Aura Pulse */}
          <ellipse
            cx="130"
            cy="110"
            rx="86"
            ry="44"
            fill="url(#cmCoreGlow)"
            className="eco-aura-pulse"
            style={{ animationPlayState: playState, transformOrigin: "130px 110px" }}
          />

          {/* Outer Expanding Ripple Ring */}
          <ellipse
            cx="130"
            cy="110"
            rx="78"
            ry="36"
            stroke="#4CC96F"
            strokeWidth="1.5"
            fill="none"
            className="eco-ripple"
            style={{ animationPlayState: playState, transformOrigin: "130px 110px" }}
          />

          {/* Isometric Circular Base Plate */}
          <ellipse
            cx="130"
            cy="110"
            rx="78"
            ry="36"
            fill="#F2FBF4"
            stroke="url(#cmRingStroke)"
            strokeWidth="3.2"
          />

          {/* Inner Dashed Orbit Track (Continuously Marching) */}
          <ellipse
            cx="130"
            cy="110"
            rx="56"
            ry="25"
            fill="#FFFFFF"
            stroke="#1B8C3B"
            strokeWidth="2.4"
            strokeDasharray="8 7"
            className="eco-orbit-dash"
            style={{ animationPlayState: playState }}
          />

          {/* Floating Leaf Emblem + Specular Sheen */}
          <g
            className="eco-leaf-float"
            style={{ animationPlayState: playState, transformOrigin: "130px 112px" }}
          >
            {/* Secondary Back Leaf */}
            <path
              d="M130 116 C144 96 155 74 171 61 C174 92 156 112 130 116 Z"
              fill="url(#cmLeafDark)"
            />
            <path
              d="M134 111 C146 95 156 80 165 68"
              stroke="#87DF9F"
              strokeOpacity="0.45"
              strokeWidth="1.6"
              strokeLinecap="round"
            />

            {/* Primary Upright 3D Leaf */}
            <path
              d="M130 116 C97 104 86 64 113 28 C148 46 161 84 130 116 Z"
              fill="url(#cmLeafMain)"
            />
            {/* Glossy Diagonal Sheen Sweep clipped inside Leaf */}
            <g clipPath="url(#cmLeafClip)">
              <rect
                x="60"
                y="18"
                width="36"
                height="112"
                fill="url(#cmSheen)"
                transform="rotate(24 130 70)"
                className="eco-leaf-sheen"
                style={{ animationPlayState: playState }}
              />
            </g>
            {/* Crisp Center Vein */}
            <path
              d="M126 111 L119 46"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            {/* Subtle Side Veins */}
            <path
              d="M123 86 L108 75 M122 70 L110 59 M123 88 L138 78 M122 71 L136 62"
              stroke="#E6FAEC"
              strokeOpacity="0.55"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </g>

          {/* Orbiting Eco Flow Nodes gliding along the elliptical ring */}
          {[
            { begin: "0s", color: "#157A36", r: 5.5 },
            { begin: "-1.6s", color: "#4CC96F", r: 4.5 },
            { begin: "-3.2s", color: "#F97316", r: 4 },
          ].map((orb, i) => (
            <g key={i}>
              <circle r={orb.r + 3.5} fill={orb.color} opacity="0.22">
                <animateMotion dur="4.8s" repeatCount="indefinite" begin={orb.begin}>
                  <mpath href="#cmOrbitPath" />
                </animateMotion>
              </circle>
              <circle r={orb.r} fill={orb.color} stroke="#FFFFFF" strokeWidth="1.5">
                <animateMotion dur="4.8s" repeatCount="indefinite" begin={orb.begin}>
                  <mpath href="#cmOrbitPath" />
                </animateMotion>
              </circle>
            </g>
          ))}

          {/* Rising Subtle Mint Sparkles / Eco Motes */}
          {[
            { cx: 88, cy: 96, r: 2.2, cls: "eco-mote-a" },
            { cx: 174, cy: 90, r: 2.6, cls: "eco-mote-b" },
            { cx: 102, cy: 62, r: 1.9, cls: "eco-mote-c" },
            { cx: 158, cy: 52, r: 2.1, cls: "eco-mote-a" },
            { cx: 132, cy: 40, r: 1.7, cls: "eco-mote-b" },
          ].map((m, idx) => (
            <circle
              key={idx}
              cx={m.cx}
              cy={m.cy}
              r={m.r}
              fill={idx % 2 === 0 ? "#4CC96F" : "#1B8C3B"}
              className={m.cls}
              style={{ animationPlayState: playState }}
            />
          ))}
        </svg>
      </div>

      {/* Video-Style Animated Caption & Progress Bar */}
      <div className="relative z-10 bg-white/85 backdrop-blur-md border-t border-brand-green-100 px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              isPlaying ? "bg-brand-green-500 animate-pulse" : "bg-gray-400"
            }`}
            aria-hidden="true"
          />
          <span className="text-xs font-semibold text-brand-green-800 shrink-0">{phase.label}</span>
          <span className="text-xs text-gray-600 truncate">· {phase.caption}</span>
        </div>

        {/* 3-Step Mini Progress Dots */}
        <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
          {STORY_PHASES.map((p, idx) => (
            <span
              key={p.label}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === phaseIdx ? "w-5 bg-brand-green-700" : "w-1.5 bg-brand-green-200"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
