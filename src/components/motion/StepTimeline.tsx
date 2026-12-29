import React, { useEffect, useRef, useState } from "react";

interface StepItem {
  num: string;
  title: string;
  shortLine: string;
  image: string;
  alt: string;
}

interface StepTimelineProps {
  steps: StepItem[];
}

export function StepTimeline({ steps }: StepTimelineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setProgress(1);
      return;
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // Draw from 0 when section enters lower 82% of viewport to 1 when upper 38% passes
      const raw = (vh * 0.84 - rect.top) / (vh * 0.52);
      setProgress(Math.min(1, Math.max(0, raw)));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const lineOffset = 100 - progress * 100;

  return (
    <div ref={containerRef} className="relative">
      {/* Scroll-Driven Animated Emerald Connector Line (Desktop) */}
      <div
        aria-hidden="true"
        className="hidden md:block absolute top-[22px] left-[16.666%] right-[16.666%] h-6 pointer-events-none z-0"
      >
        <svg viewBox="0 0 100 12" preserveAspectRatio="none" className="w-full h-full overflow-visible">
          <line
            x1="0"
            y1="6"
            x2="100"
            y2="6"
            stroke="#cbd5cf"
            strokeWidth="2"
            strokeDasharray="3 3"
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1="0"
            y1="6"
            x2="100"
            y2="6"
            stroke="#157a36"
            strokeWidth="3"
            strokeLinecap="round"
            pathLength="100"
            strokeDasharray="100"
            strokeDashoffset={lineOffset}
            vectorEffect="non-scaling-stroke"
            style={{ transition: "stroke-dashoffset 140ms linear" }}
          />
        </svg>
      </div>

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
        {steps.map((step, idx) => {
          const threshold = idx === 0 ? 0.08 : idx === 1 ? 0.45 : 0.82;
          const active = progress >= threshold;
          return (
            <div
              key={step.num}
              className="group flex flex-col items-center text-center"
            >
              {/* Timeline Step Node */}
              <div className="relative mb-6">
                <span
                  aria-hidden="true"
                  className={`absolute -inset-2 rounded-full bg-brand-green-400/25 blur-sm transition-opacity duration-500 ${
                    active ? "opacity-100" : "opacity-0"
                  }`}
                />
                <span
                  className={`relative z-10 inline-flex items-center justify-center h-11 px-4 rounded-xl border text-xs font-mono font-semibold tracking-wider transition-all duration-500 ${
                    active
                      ? "bg-brand-green-700 border-brand-green-700 text-white shadow-[var(--shadow-card-hover)] scale-105"
                      : "bg-white border-gray-300 text-gray-600 shadow-xs"
                  }`}
                >
                  STEP {step.num}
                </span>
              </div>

              {/* Elevated Step Card with Pop-Out 3D Image */}
              <div
                className={`w-full h-full flex flex-col items-center bg-white border rounded-3xl p-6 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 ${
                  active
                    ? "border-brand-green-200/90 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)]"
                    : "border-gray-200 shadow-xs"
                }`}
              >
                <div className="mint-frame relative mx-auto mb-5 aspect-[6/5] w-full max-w-52 flex items-center justify-center overflow-visible p-4">
                  <img
                    src={step.image}
                    alt={step.alt}
                    loading="lazy"
                    className={`size-full object-contain product-pop-shadow transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      active ? "scale-105 -translate-y-1" : "scale-95"
                    } group-hover:scale-112 group-hover:-translate-y-2.5`}
                  />
                </div>
                <h3 className="text-lg font-bold text-gray-900 font-display">{step.title}</h3>
                <p className="text-sm text-gray-600 mt-1.5 font-normal">{step.shortLine}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
