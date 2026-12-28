import { useEffect, useState } from "react";

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return reduced;
}

export function useInView<T extends HTMLElement>(threshold = 0.2) {
  const [node, setNode] = useState<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!node) return;

    const markIfVisible = () => {
      const rect = node.getBoundingClientRect();
      const visible = rect.top < window.innerHeight * 0.92 && rect.bottom > 40;
      if (visible) setInView(true);
      return visible;
    };

    if (markIfVisible()) return;

    const fallback = window.setTimeout(() => setInView(true), 1400);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(node);
    window.addEventListener("scroll", markIfVisible, { passive: true });
    window.addEventListener("resize", markIfVisible);
    return () => {
      observer.disconnect();
      window.clearTimeout(fallback);
      window.removeEventListener("scroll", markIfVisible);
      window.removeEventListener("resize", markIfVisible);
    };
  }, [node, threshold]);

  return { ref: setNode, inView };
}

export function useCountUp(
  target: number,
  active: boolean,
  options?: { decimals?: number; duration?: number },
) {
  const decimals = options?.decimals ?? 0;
  const duration = options?.duration ?? 1200;
  const reduced = usePrefersReducedMotion();
  const [value, setValue] = useState(target);

  useEffect(() => {
    if (!active) return;
    if (reduced) {
      setValue(target);
      return;
    }

    setValue(0);
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - progress) ** 3;
      setValue(target * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
      else setValue(target);
    };
    frame = requestAnimationFrame(tick);
    const fallback = window.setTimeout(() => setValue(target), duration + 200);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(fallback);
    };
  }, [active, duration, reduced, target]);

  if (decimals > 0) return value.toFixed(decimals);
  return Math.round(value).toLocaleString("en-US");
}
