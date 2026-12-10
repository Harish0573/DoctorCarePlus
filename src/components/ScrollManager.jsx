import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const STORAGE_KEY = "dc_scroll_positions_v1";
const MAX_ENTRIES = 60;

// In-memory scroll position maps keyed by React Router history key & path fallback
const keyPositions = new Map();
const pathPositions = new Map();

function loadStoredPositions() {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      if (parsed.byKey && typeof parsed.byKey === "object") {
        Object.entries(parsed.byKey).forEach(([k, v]) => {
          if (typeof v === "number" && Number.isFinite(v) && v >= 0) {
            keyPositions.set(k, v);
          }
        });
      }
      if (parsed.byPath && typeof parsed.byPath === "object") {
        Object.entries(parsed.byPath).forEach(([k, v]) => {
          if (typeof v === "number" && Number.isFinite(v) && v >= 0) {
            pathPositions.set(k, v);
          }
        });
      }
    }
  } catch {
    // Ignore storage restrictions
  }
}

let persistTimer = null;

function persistPositionsSoon() {
  if (persistTimer !== null) return;
  persistTimer = window.setTimeout(() => {
    persistTimer = null;
    try {
      const trimMap = (map) => {
        const entries = Array.from(map.entries());
        const sliced = entries.length > MAX_ENTRIES ? entries.slice(-MAX_ENTRIES) : entries;
        return Object.fromEntries(sliced);
      };
      window.sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          byKey: trimMap(keyPositions),
          byPath: trimMap(pathPositions),
        })
      );
    } catch {
      // Ignore storage quota or sandbox errors
    }
  }, 180);
}

function recordScrollPosition(key, path, y) {
  const safeY = Math.max(0, Math.round(Number(y) || 0));
  if (key) {
    keyPositions.set(key, safeY);
  }
  if (path) {
    pathPositions.set(path, safeY);
  }
  persistPositionsSoon();
}

function getCurrentScrollY() {
  return Math.max(
    0,
    Math.round(
      window.scrollY ??
        window.pageYOffset ??
        document.documentElement?.scrollTop ??
        0
    )
  );
}

/**
 * Jumps scroll position immediately without letting CSS `scroll-behavior: smooth`
 * slow down route transitions or back-navigation restoration.
 */
function instantScrollTo(y) {
  const targetY = Math.max(0, Math.round(y));
  const html = document.documentElement;
  html.style.scrollBehavior = "auto";
  window.scrollTo({ top: targetY, left: 0, behavior: "instant" });
  html.scrollTop = targetY;
  if (document.body) {
    document.body.scrollTop = targetY;
  }
}

// Hydrate once on module load
if (typeof window !== "undefined") {
  loadStoredPositions();
}

export default function ScrollManager() {
  const location = useLocation();
  const navigationType = useNavigationType();

  const currentPath = `${location.pathname}${location.search}`;
  const activeEntryRef = useRef({ key: location.key, path: currentPath });
  const isRestoringRef = useRef(false);

  // Take full control of history scroll restoration so browser native scroll doesn't clash
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      const previous = window.history.scrollRestoration;
      window.history.scrollRestoration = "manual";
      return () => {
        window.history.scrollRestoration = previous;
      };
    }
    return undefined;
  }, []);

  // Continuously record the user's exact scroll position for the active route
  useEffect(() => {
    let rafId = null;

    const captureCurrent = () => {
      if (isRestoringRef.current) return;
      const y = getCurrentScrollY();
      recordScrollPosition(activeEntryRef.current.key, activeEntryRef.current.path, y);
    };

    const handleScroll = () => {
      if (isRestoringRef.current) return;
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        captureCurrent();
      });
    };

    // Capture exact scroll immediately on link/button tap before React swaps routes
    const handleBeforeNavigateInteraction = () => {
      captureCurrent();
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("pointerdown", handleBeforeNavigateInteraction, {
      capture: true,
      passive: true,
    });
    document.addEventListener("click", handleBeforeNavigateInteraction, {
      capture: true,
      passive: true,
    });
    window.addEventListener("pagehide", captureCurrent, { passive: true });

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("pointerdown", handleBeforeNavigateInteraction, {
        capture: true,
      });
      document.removeEventListener("click", handleBeforeNavigateInteraction, {
        capture: true,
      });
      window.removeEventListener("pagehide", captureCurrent);
    };
  }, []);

  // Synchronously handle scroll jump (new page) or exact restoration (Back/Forward)
  useLayoutEffect(() => {
    const html = document.documentElement;
    activeEntryRef.current = { key: location.key, path: currentPath };

    let cancelled = false;
    let rafId = null;
    let settleTimer = null;
    let resizeObserver = null;

    function cancelOnUserInput() {
      cleanupRestoration();
    }

    function cancelOnKeyInput(event) {
      if (
        event.key === "ArrowDown" ||
        event.key === "ArrowUp" ||
        event.key === "PageDown" ||
        event.key === "PageUp" ||
        event.key === "Space" ||
        event.key === " " ||
        event.key === "Home" ||
        event.key === "End"
      ) {
        cleanupRestoration();
      }
    }

    function cleanupRestoration() {
      cancelled = true;
      isRestoringRef.current = false;
      html.style.scrollBehavior = "";
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (settleTimer !== null) {
        window.clearTimeout(settleTimer);
        settleTimer = null;
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      }
      window.removeEventListener("wheel", cancelOnUserInput);
      window.removeEventListener("touchstart", cancelOnUserInput);
      window.removeEventListener("pointerdown", cancelOnUserInput);
      window.removeEventListener("keydown", cancelOnKeyInput);
    }

    // 1. Back / Forward navigation (POP) -> restore exact previous scroll position
    if (navigationType === "POP") {
      const savedByKey = keyPositions.get(location.key);
      const savedByPath = pathPositions.get(currentPath);
      const targetY =
        typeof savedByKey === "number"
          ? savedByKey
          : typeof savedByPath === "number"
          ? savedByPath
          : 0;

      if (targetY <= 0) {
        instantScrollTo(0);
        rafId = window.requestAnimationFrame(() => {
          html.style.scrollBehavior = "";
        });
        return cleanupRestoration;
      }

      isRestoringRef.current = true;
      window.addEventListener("wheel", cancelOnUserInput, { passive: true });
      window.addEventListener("touchstart", cancelOnUserInput, { passive: true });
      window.addEventListener("pointerdown", cancelOnUserInput, { passive: true });
      window.addEventListener("keydown", cancelOnKeyInput, { passive: true });

      const startedAt = performance.now();
      let matchedFrames = 0;

      const attemptRestore = () => {
        if (cancelled) return;
        instantScrollTo(targetY);

        const maxScrollable = Math.max(
          0,
          (document.documentElement?.scrollHeight || 0) - window.innerHeight
        );
        const currentY = getCurrentScrollY();
        const reachedTarget =
          Math.abs(currentY - targetY) <= 2 && maxScrollable >= targetY - 2;

        if (reachedTarget) {
          matchedFrames += 1;
        } else {
          matchedFrames = 0;
        }

        const elapsed = performance.now() - startedAt;
        // Stop once stably matched for 3 consecutive frames or after 900ms max
        if (matchedFrames >= 3 || elapsed > 900) {
          cleanupRestoration();
          return;
        }

        rafId = window.requestAnimationFrame(attemptRestore);
      };

      // Run immediately before first paint, then retry while async content/images expand height
      attemptRestore();

      if (typeof ResizeObserver !== "undefined" && document.body) {
        resizeObserver = new ResizeObserver(() => {
          if (!cancelled) {
            instantScrollTo(targetY);
          }
        });
        resizeObserver.observe(document.body);
      }

      settleTimer = window.setTimeout(() => {
        cleanupRestoration();
      }, 950);

      return cleanupRestoration;
    }

    // 2. New page navigation (PUSH / REPLACE)
    if (location.hash) {
      const targetId = decodeURIComponent(location.hash.slice(1));
      const scrollToHash = () => {
        const el = document.getElementById(targetId);
        if (el) {
          html.style.scrollBehavior = "";
          el.scrollIntoView({ behavior: "smooth", block: "start" });
          return true;
        }
        return false;
      };

      if (!scrollToHash()) {
        rafId = window.requestAnimationFrame(() => {
          scrollToHash();
        });
      }
      return cleanupRestoration;
    }

    // Quick instant scroll to top for every new page
    isRestoringRef.current = true;
    instantScrollTo(0);
    recordScrollPosition(location.key, currentPath, 0);

    // One follow-up frame clears any residual touch-scroll momentum on mobile
    rafId = window.requestAnimationFrame(() => {
      if (!cancelled) {
        instantScrollTo(0);
      }
      isRestoringRef.current = false;
      html.style.scrollBehavior = "";
    });

    return cleanupRestoration;
  }, [location.key, currentPath, location.hash, navigationType]);

  return null;
}
