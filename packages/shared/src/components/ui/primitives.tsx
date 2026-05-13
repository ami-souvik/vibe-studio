"use client";

import React from "react";
import { Button } from "./button";
import { cn } from "../../lib/utils";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

// ── Design tokens — kept for SVG fill/stroke attributes only ─────────────────
// Tailwind cannot set SVG presentation attributes; these remain as JS values.
export const T = {
  bg: "#faf9f6",
  bgSoft: "#f5f4f0",
  surface: "#ffffff",
  surfaceInset: "#faf9f6",
  ink: "#1c1917",
  ink2: "#44403c",
  muted: "#78716c",
  muted2: "#a8a29e",
  line: "#e7e5e4",
  lineSoft: "#f5f5f4",
  accent: "#1c1917",
  accentSoft: "#f5f4f0",
  accentInk: "#1c1917",
  warn: "oklch(0.72 0.15 65)",
  danger: "#dc2626",
  fontSerif: "var(--font-serif, 'Libre Baskerville', Georgia, serif)",
  fontSans: "var(--default-font-family, 'Poppins', system-ui, sans-serif)",
  fontMono: "var(--font-mono, 'Geist Mono', monospace)",
} as const;

// ── Icon ─────────────────────────────────────────────────────────────────────
interface IconProps {
  name: string;
  size?: number;
  stroke?: number;
  className?: string;
  style?: React.CSSProperties;
}

export function Icon({ name, size = 16, stroke = 1.6, className = "", style = {} }: IconProps) {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: stroke,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    style,
  };
  switch (name) {
    case "tree":
      return (
        <svg {...props}>
          <path d="M12 4v6" />
          <path d="M12 14v6" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="6" cy="20" r="2" />
          <circle cx="18" cy="20" r="2" />
          <circle cx="12" cy="3" r="1.5" />
          <path d="M12 14l-6 6" />
          <path d="M12 14l6 6" />
        </svg>
      );
    case "arrow-right":
      return (
        <svg {...props}>
          <path d="M5 12h14" />
          <path d="M13 6l6 6-6 6" />
        </svg>
      );
    case "arrow-left":
      return (
        <svg {...props}>
          <path d="M19 12H5" />
          <path d="M11 18l-6-6 6-6" />
        </svg>
      );
    case "check":
      return (
        <svg {...props}>
          <path d="M20 6L9 17l-5-5" />
        </svg>
      );
    case "send":
      return (
        <svg {...props}>
          <path d="M22 2L11 13" />
          <path d="M22 2l-7 20-4-9-9-4 20-7z" />
        </svg>
      );
    case "sparkle":
      return (
        <svg {...props}>
          <path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
        </svg>
      );
    case "users":
      return (
        <svg {...props}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "headset":
      return (
        <svg {...props}>
          <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
          <path d="M21 19a2 2 0 0 1-2 2h-1v-6h3z" />
          <path d="M3 19a2 2 0 0 0 2 2h1v-6H3z" />
        </svg>
      );
    case "zap":
      return (
        <svg {...props}>
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
        </svg>
      );
    case "upload":
      return (
        <svg {...props}>
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <path d="M17 8l-5-5-5 5" />
          <path d="M12 3v12" />
        </svg>
      );
    case "file":
      return (
        <svg {...props}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6" />
        </svg>
      );
    case "globe":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18" />
          <path d="M12 3a14 14 0 0 1 0 18" />
          <path d="M12 3a14 14 0 0 0 0 18" />
        </svg>
      );
    case "plug":
      return (
        <svg {...props}>
          <path d="M12 2v4" />
          <path d="M8 6h8v6a4 4 0 0 1-8 0z" />
          <path d="M12 16v6" />
        </svg>
      );
    case "shield":
      return (
        <svg {...props}>
          <path d="M12 2l8 3v7c0 5-4 8.5-8 10-4-1.5-8-5-8-10V5z" />
        </svg>
      );
    case "play":
      return (
        <svg {...props}>
          <polygon points="6 4 20 12 6 20 6 4" fill="currentColor" />
        </svg>
      );
    case "settings":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
        </svg>
      );
    case "calendar":
      return (
        <svg {...props}>
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4" />
          <path d="M8 2v4" />
          <path d="M3 10h18" />
        </svg>
      );
    case "mail":
      return (
        <svg {...props}>
          <path d="M3 7l9 6 9-6" />
          <rect x="3" y="5" width="18" height="14" rx="2" />
        </svg>
      );
    case "credit":
      return (
        <svg {...props}>
          <rect x="2" y="5" width="20" height="14" rx="2" />
          <path d="M2 10h20" />
        </svg>
      );
    case "graph":
      return (
        <svg {...props}>
          <circle cx="6" cy="6" r="2" />
          <circle cx="18" cy="6" r="2" />
          <circle cx="6" cy="18" r="2" />
          <circle cx="18" cy="18" r="2" />
          <circle cx="12" cy="12" r="2" />
          <path d="M7.5 7.5L10.5 10.5" />
          <path d="M16.5 7.5L13.5 10.5" />
          <path d="M7.5 16.5L10.5 13.5" />
          <path d="M16.5 16.5L13.5 13.5" />
        </svg>
      );
    case "rotate":
      return (
        <svg {...props}>
          <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
          <path d="M21 3v5h-5" />
          <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
          <path d="M3 21v-5h5" />
        </svg>
      );
    case "trigger":
      return (
        <svg {...props}>
          <path d="M9 4h6l3 5-6 11-6-11z" />
        </svg>
      );
    case "x":
      return (
        <svg {...props}>
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      );
    case "moon":
      return (
        <svg {...props}>
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
      );
    case "lock":
      return (
        <svg {...props}>
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
      );
    case "drag":
      return (
        <svg {...props}>
          <circle cx="9" cy="6" r="1.2" fill="currentColor" />
          <circle cx="9" cy="12" r="1.2" fill="currentColor" />
          <circle cx="9" cy="18" r="1.2" fill="currentColor" />
          <circle cx="15" cy="6" r="1.2" fill="currentColor" />
          <circle cx="15" cy="12" r="1.2" fill="currentColor" />
          <circle cx="15" cy="18" r="1.2" fill="currentColor" />
        </svg>
      );
    default:
      return null;
  }
}

// ── StepRail ─────────────────────────────────────────────────────────────────
export function StepRail({ total, current }: { total: number; current: number }) {
  return (
    <div className="flex items-center gap-1.5 px-1">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={cn(
            "h-2 rounded-full transition-all duration-[250ms]",
            i === current
              ? "w-[22px] bg-stone-900"
              : i < current
                ? "w-2 bg-stone-900"
                : "w-2 bg-stone-200"
          )}
        />
      ))}
    </div>
  );
}

// ── Pill ─────────────────────────────────────────────────────────────────────
export function Pill({
  children,
  live = false,
  className,
}: {
  children: React.ReactNode;
  live?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-[10px] py-1 rounded-full text-[11px] font-semibold tracking-[0.02em]",
        live
          ? "bg-stone-100 text-stone-900 border border-transparent"
          : "bg-stone-100 text-stone-500 border border-stone-200",
        className
      )}
    >
      {live && <span className="w-1.5 h-1.5 rounded-full bg-stone-900 animate-ob-pulse-dot" />}
      {children}
    </span>
  );
}

// ── Eyebrow ───────────────────────────────────────────────────────────────────
export function Eyebrow({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn("text-[10px] font-bold tracking-[0.18em] uppercase text-stone-400", className)}
    >
      {children}
    </div>
  );
}

// ── StepHeader ────────────────────────────────────────────────────────────────
export function StepHeader({
  eyebrow,
  title,
  sub,
}: {
  eyebrow: string;
  title: React.ReactNode;
  sub?: string;
}) {
  return (
    <div className="flex flex-col gap-3 mb-9 max-w-[720px] animate-ob-fade-up">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1 className="font-serif text-[clamp(28px,4vw,44px)] leading-[1.1] m-0 text-stone-900 tracking-[-0.01em]">
        {title}
      </h1>
      {sub && (
        <p className="m-0 text-stone-500 text-[15px] leading-relaxed font-light max-w-[600px]">
          {sub}
        </p>
      )}
    </div>
  );
}

// ── StepFooter ────────────────────────────────────────────────────────────────────
export function StepFooter({
  onBack,
  onNext,
  nextLabel = "Continue",
  nextDisabled = false,
  hideBack = false,
  secondary,
}: {
  onBack?: () => void;
  onNext?: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  hideBack?: boolean;
  secondary?: React.ReactNode;
}) {
  return (
    <div className="flex justify-between items-center mt-12 pt-6 border-t border-stone-100 flex-wrap gap-3">
      {!hideBack ? (
        <Button variant="ghost" size="sm" onClick={onBack}>
          <Icon name="arrow-left" size={14} /> Back
        </Button>
      ) : (
        <span />
      )}
      <div className="flex items-center gap-3">
        {secondary}
        <Button
          variant="solid"
          onClick={!nextDisabled ? onNext : undefined}
          disabled={nextDisabled}
        >
          {nextLabel} <Icon name="arrow-right" size={14} />
        </Button>
      </div>
    </div>
  );
}

// ── Shared chat bubble ────────────────────────────────────────────────────────
export function Bubble({ from, text }: { from: "user" | "assistant"; text: string }) {
  return (
    <div
      className={cn("animate-ob-fade-up", from === "user" ? "max-w-[78%] self-end" : "self-start")}
    >
      <div
        className={cn(
          "leading-normal rounded-[14px] [&>p:first-child]:mt-0 [&>p:last-child]:mb-0 [&_p]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-2 [&_li]:mt-1 [&_a]:underline hover:[&_a]:text-stone-500 [&_code]:font-mono [&_code]:bg-black/10 [&_code]:px-1 [&_code]:py-0.5 [&_code]:rounded [&_pre]:bg-black/10 [&_pre]:p-2 [&_pre]:rounded-md [&_pre_code]:bg-transparent [&_pre_code]:p-0",
          from === "user"
            ? "px-[14px] py-[10px] bg-stone-900 text-stone-50 rounded-br-[4px] [&_a]:text-stone-300 [&_code]:bg-white/20 [&_pre]:bg-white/10"
            : "text-[13.5px] font-serif text-stone-900 rounded-bl-[4px] [&_a]:text-stone-600"
        )}
      >
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
      </div>
    </div>
  );
}

// ── Typing indicator ──────────────────────────────────────────────────────────
export function TypingDots() {
  return (
    <div className="flex gap-1 items-center px-[14px] py-2 bg-stone-100 rounded-[14px] self-start animate-ob-fade-in">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-stone-400 inline-block"
          style={{ animation: `ob-pulse-dot 1.2s ease-in-out ${i * 0.15}s infinite` }}
        />
      ))}
    </div>
  );
}

// ── Stat ──────────────────────────────────────────────────────────────────────
export function Stat({ k, l }: { k: string | number; l: string }) {
  return (
    <div className="flex flex-col min-w-[80px]">
      <span className="font-serif text-lg">{k}</span>
      <span className="text-[10px] font-bold tracking-[0.14em] uppercase text-stone-500">{l}</span>
    </div>
  );
}

// ── SwarmPreview (static SVG) ─────────────────────────────────────────────────
export function SwarmPreview({ compact = false }: { compact?: boolean }) {
  const s = compact ? 0.85 : 1;
  return (
    <svg width={360 * s} height={300 * s} viewBox="0 0 360 300" style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id="obAgentG" cx="50%" cy="50%">
          <stop offset="0%" stopColor={T.accent} stopOpacity="0.18" />
          <stop offset="100%" stopColor={T.accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      <g stroke={T.line} strokeWidth="1" fill="none">
        <path d="M180 60 L80 170" />
        <path d="M180 60 L180 170" />
        <path d="M180 60 L280 170" />
        <path d="M80 170 L80 240" />
        <path d="M280 170 L280 240" />
      </g>
      <g
        stroke={T.accent}
        strokeWidth="1.4"
        fill="none"
        strokeDasharray="4 4"
        style={{ animation: "ob-dashflow 1.2s linear infinite" }}
      >
        <path d="M180 60 L180 170" />
      </g>
      <g transform="translate(180,60)">
        <circle r="34" fill="url(#obAgentG)" />
        <circle r="22" fill={T.ink} />
        <text textAnchor="middle" y="4" fill={T.bg} fontSize="9" fontFamily={T.fontMono}>
          CoS
        </text>
      </g>
      {[
        { x: 80, y: 170, l: "Lead" },
        { x: 180, y: 170, l: "Outreach" },
        { x: 280, y: 170, l: "Sched" },
      ].map((w, i) => (
        <g key={i} transform={`translate(${w.x},${w.y})`}>
          <circle r="22" fill={T.surface} stroke={T.line} />
          <text textAnchor="middle" y="3" fill={T.ink} fontSize="9" fontFamily={T.fontMono}>
            {w.l}
          </text>
        </g>
      ))}
      {[
        { x: 80, y: 240, l: "Web" },
        { x: 280, y: 240, l: "Cal" },
      ].map((w, i) => (
        <g key={i} transform={`translate(${w.x},${w.y})`}>
          <rect x="-18" y="-12" width="36" height="24" rx="6" fill={T.bgSoft} stroke={T.line} />
          <text textAnchor="middle" y="3" fill={T.muted} fontSize="9" fontFamily={T.fontMono}>
            {w.l}
          </text>
        </g>
      ))}
    </svg>
  );
}
