import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * Smoothly animates each route opening and progressively reveals page sections
 * as the visitor scrolls — while skipping reveal hiding on Back (POP) navigation
 * so returning to a saved scroll position opens immediately without flicker.
 */
export default function PageTransition({ children }) {
  const location = useLocation();
  const navigationType = useNavigationType();
  const containerRef = useRef(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return undefined;

    const sections = Array.from(root.querySelectorAll("section"));
    if (sections.length === 0) return undefined;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    // On Back/Forward (POP) or reduced-motion, keep every section immediately visible
    if (navigationType === "POP" || prefersReduced || typeof IntersectionObserver === "undefined") {
      sections.forEach((sec) => {
        sec.classList.remove("dc-section-reveal");
        sec.classList.add("dc-section-visible");
      });
      return undefined;
    }

    const vh = window.innerHeight || 800;
    const toObserve = [];

    sections.forEach((sec, idx) => {
      const rect = sec.getBoundingClientRect();
      // Keep hero / initially visible sections visible right away (page animation handles them)
      if (idx === 0 || rect.top < vh * 0.92) {
        sec.classList.remove("dc-section-reveal");
        sec.classList.add("dc-section-visible");
      } else {
        sec.classList.add("dc-section-reveal");
        sec.classList.remove("dc-section-visible");
        toObserve.push(sec);
      }
    });

    if (toObserve.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("dc-section-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.04,
        rootMargin: "0px 0px -24px 0px",
      }
    );

    toObserve.forEach((sec) => observer.observe(sec));

    return () => {
      observer.disconnect();
    };
  }, [location.pathname, location.key, navigationType]);

  return (
    <div
      key={location.pathname}
      ref={containerRef}
      className={`flex-1 ${navigationType === "POP" ? "" : "dc-page-enter"}`}
    >
      {children}
    </div>
  );
}
