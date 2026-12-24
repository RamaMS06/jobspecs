"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// The brand face: cut-paper portrait whose glasses have one round lens (designer) and one square (developer).
// Same artwork as public/brand/face.svg and glasses-icon.svg, with the pupils drawn separately so they can move.
// The parent supplies the vermilion tile and clips the corners.
const INK = "#1d1b17";
const CREAM = "#faf4e8";
const VERMILION = "#e55033";
const YELLOW = "#f4b942";

const EYE_Y = 0.58; // vertical center of the lenses, as a fraction of the height

// Where the caret is on screen, roughly: text width of the last line, wrapped to the field width.
// ponytail: ignores word-wrap and mid-text caret. Upgrade: mirror-div caret measurement if it looks off.
const ctx = typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d");
function caretPoint(el: HTMLTextAreaElement | HTMLInputElement) {
  const r = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  const pad = parseFloat(cs.paddingLeft);
  const inner = r.width - pad - parseFloat(cs.paddingRight);
  if (ctx) ctx.font = cs.font;
  const w = ctx?.measureText(el.value.split("\n").pop() ?? "").width ?? 0;
  return { x: r.left + pad + (w % inner), y: r.top + r.height / 2 };
}

type Props = {
  className?: string;
  text?: string; // composer text; eyes follow the caret while it changes
  happy?: boolean; // wider smile; eyes keep following
  compact?: boolean; // glasses only, for sizes where the full face gets crowded
};

export function BrandFace({ className, text = "", happy = false, compact = false }: Props) {
  const ref = useRef<SVGSVGElement>(null);
  const [look, setLook] = useState({ x: 0.7, y: 0.2 }); // gaze direction, length 0–1

  // Turn eyes (and head, unless reduced motion) toward a screen point.
  const lookAt = useCallback((x: number, y: number) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = x - (r.left + r.width / 2);
    const dy = y - (r.top + r.height * EYE_Y);
    const reach = Math.max(Math.hypot(dx, dy), 120); // full deflection from 120px away
    setLook({ x: dx / reach, y: dy / reach });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Head turns toward the point, capped at 12° sideways and 8° up/down.
    const ry = Math.max(-1, Math.min(1, dx / (innerWidth / 2))) * 12;
    const rx = Math.max(-1, Math.min(1, dy / (innerHeight / 2))) * -8;
    el.style.transform = `perspective(400px) rotateY(${ry}deg) rotateX(${rx}deg)`;
  }, []);

  useEffect(() => {
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => lookAt(e.clientX, e.clientY));
    };
    addEventListener("pointermove", onMove);
    return () => {
      removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, [lookAt]);

  useEffect(() => {
    const el = document.activeElement;
    if (!text || !(el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement)) return;
    const { x, y } = caretPoint(el);
    lookAt(x, y);
  }, [text, lookAt]);

  const travel = compact ? 3.4 : 2.8; // how far pupils move inside the lenses
  const pupils = {
    fill: INK,
    className: "transition-transform duration-150 ease-out motion-reduce:transition-none",
    style: { transform: `translate(${look.x * travel}px, ${look.y * travel}px)` },
  };

  return (
    <svg
      ref={ref}
      viewBox="0 0 64 64"
      fillRule="evenodd"
      aria-hidden
      className={`overflow-visible transition-transform duration-300 ease-out motion-reduce:transition-none ${className ?? ""}`}
    >
      {compact ? (
        <>
          <path fill={CREAM} d="M17 19L26 22L30 31L27 41L18 45L8 41L4 32L8 23ZM35 20L59 18.5L60 43L36 44.5Z" />
          <path fill={INK} d="M17 18L26 21L31 31L28 42L18 46L7 42L3 32L7 22ZM17.5 23.5L10.5 26L8.5 32L11 38L18 40.5L24 38L25.5 31L22.5 25.5ZM34 19L60 17.5L61 44L35 45.5ZM39.5 24L40 40L55.5 39L55 23Z" />
          <path fill={INK} d="M29 28L36 27.5V32.5L29 33Z" />
          <g {...pupils}>
            <circle cx={17} cy={32} r={4} />
            <rect x={43.6} y={27.5} width={8} height={8} />
          </g>
        </>
      ) : (
        <>
          {/* Collar runs past the bottom edge so the head can tilt without showing a gap. */}
          <path fill={INK} d="M9 64L21 55.5L45 53.5L56 64L62 72H2Z" />
          <path fill={CREAM} d="M12 22L33 14L35 58L32 60L23 57L11 45Z" />
          <path fill={YELLOW} d="M33 14L53 21L54 43L43 57L32 60Z" />
          <path fill={CREAM} d="M20 28L28 30L31 37L29 45L21 48L13 45L11 38L13 31ZM35.5 28L54 26.5L55 46L36.5 47Z" />
          <g {...pupils}>
            <circle cx={21} cy={38.2} r={3} />
            <rect x={42.4} y={34.4} width={5.6} height={5.6} />
          </g>
          <path fill={INK} d="M19 27L28 29.5L32 37L29.5 46L21 49L12.5 46L10 38L12.5 30ZM19.5 31L15.5 33L14 38L16 43L21 45L26.5 43L28 37.5L25.5 32.5ZM34.5 27L55 25.5L56 47L35.5 48ZM38.5 30.8L39 44L52 43.3L51.3 29.8Z" />
          <path fill={INK} d="M30 34.5L36 34V37.5L30 38Z" />
          <path fill={INK} d="M7 34L5 23L9 13L18 6.5L29 8.5L41 3.5L52 8L59 19L58.5 34C57 29 54.5 25 50.5 22C45 25.5 39 22 36 14.5C32.5 22 26 27.5 17.5 24C13 26 9 29 7 34Z" />
          <path fill={VERMILION} d="M32.5 41L35 51L30 50Z" />
          <path fill={INK} d={happy ? "M24 51L32 53.5L43 49L38 55.5L31 57.5Z" : "M27 53.5L40 51.8L35 56Z"} />
        </>
      )}
    </svg>
  );
}
