import React, { useEffect, useRef, useState } from "react";

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  variant?: "up" | "mask" | "fade";
}

export function ScrollReveal({
  children,
  className = "",
  delay = 0,
  variant = "up",
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setVisible(true);
      return;
    }

    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    if (el.getBoundingClientRect().top <= window.innerHeight + 60) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.02, rootMargin: "0px 0px -12px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const baseTransition = "transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]";

  const hiddenState =
    variant === "mask"
      ? "opacity-0 translate-y-6 scale-[0.985]"
      : variant === "fade"
        ? "opacity-0"
        : "opacity-0 translate-y-5";

  const visibleState = "opacity-100 translate-y-0 scale-100";

  return (
    <div
      ref={ref}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={`${baseTransition} ${visible ? visibleState : hiddenState} ${className}`}
    >
      {children}
    </div>
  );
}
