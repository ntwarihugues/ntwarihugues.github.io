import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "./hooks";

function useFinePointer() {
  const [fine, setFine] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(hover: hover) and (pointer: fine)").matches
      : false,
  );

  useEffect(() => {
    const media = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFine(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return fine;
}

export function CursorGlow() {
  const reduced = usePrefersReducedMotion();
  const finePointer = useFinePointer();

  useEffect(() => {
    const root = document.documentElement;

    const disable = () => {
      root.classList.remove("has-pointer");
      root.style.removeProperty("--mx");
      root.style.removeProperty("--my");
    };

    if (reduced || !finePointer) {
      disable();
      return;
    }

    root.classList.add("has-pointer");
    let frame = 0;
    let x = window.innerWidth * 0.72;
    let y = window.innerHeight * 0.28;

    const apply = () => {
      frame = 0;
      root.style.setProperty("--mx", `${x}px`);
      root.style.setProperty("--my", `${y}px`);
    };

    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(apply);
    };

    apply();
    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
      disable();
    };
  }, [finePointer, reduced]);

  return <div className="cursor-glow" aria-hidden="true" />;
}
