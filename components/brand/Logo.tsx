import { useId } from "react";
import clsx from "clsx";

/**
 * Vector rendition of the Select Lounge mark: four iridescent corner brackets
 * framing a glowing orb. Pure SVG so it stays crisp at any size and can be
 * animated with CSS.
 */
export function LogoMark({ className, animated = false }: { className?: string; animated?: boolean }) {
  const uid = useId().replace(/:/g, "");
  const g = (name: string) => `${name}-${uid}`;

  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Select Lounge">
      <defs>
        <linearGradient id={g("tl")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0abfc" />
          <stop offset="1" stopColor="#a78bfa" />
        </linearGradient>
        <linearGradient id={g("tr")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#99f6e4" />
          <stop offset="1" stopColor="#5eead4" />
        </linearGradient>
        <linearGradient id={g("bl")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#67e8f9" />
          <stop offset="1" stopColor="#5eead4" />
        </linearGradient>
        <linearGradient id={g("br")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#818cf8" />
          <stop offset="1" stopColor="#a78bfa" />
        </linearGradient>
        <radialGradient id={g("orb")} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fdf4ff" />
          <stop offset="0.35" stopColor="#c4b5fd" />
          <stop offset="0.7" stopColor="#5eead4" />
          <stop offset="1" stopColor="#f0abfc" />
        </radialGradient>
        <filter id={g("glow")} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>

      <g fill="none" strokeWidth="7" strokeLinecap="square">
        <path d="M8 34V8h26" stroke={`url(#${g("tl")})`} />
        <path d="M86 8h26v26" stroke={`url(#${g("tr")})`} />
        <path d="M8 86v26h26" stroke={`url(#${g("bl")})`} />
        <path d="M112 86v26H86" stroke={`url(#${g("br")})`} />
      </g>

      <g className={clsx(animated && "origin-center animate-orb")} style={{ transformBox: "fill-box" }}>
        <circle cx="60" cy="52" r="20" fill={`url(#${g("orb")})`} filter={`url(#${g("glow")})`} opacity="0.7" />
        <circle cx="60" cy="52" r="17" fill={`url(#${g("orb")})`} />
      </g>
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={clsx("inline-flex flex-col items-center leading-none", className)}>
      <span className="font-sans text-[1em] font-light tracking-[-0.02em]">select</span>
      <span className="mt-[0.18em] font-sans text-[0.32em] font-light tracking-[0.62em] pl-[0.62em] text-fg/80">
        LOUNGE
      </span>
    </span>
  );
}
