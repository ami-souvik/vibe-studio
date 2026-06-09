"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const ACCENT = "#F05722";
const BLACK = "#000000";
const WHITE = "#FFFFFF";
const MUTED = "rgba(255,255,255,0.5)";
const FAINT = "rgba(255,255,255,0.12)";

// ─── Ticker ───────────────────────────────────────────────────────────────────

function Ticker() {
  const items = [
    "Lead CRM",
    "Site Surveys",
    "AI Quotations",
    "Project Execution",
    "Payment Milestones",
    "Vendor Management",
    "Finance & P&L",
    "Inventory Tracking",
    "Task Management",
    "Client Handover",
  ];
  const doubled = [...items, ...items];

  return (
    <div
      className="overflow-hidden py-3 border-y"
      style={{ borderColor: FAINT, background: "#0a0a0a" }}
    >
      <div className="flex animate-[ticker_28s_linear_infinite] whitespace-nowrap">
        {doubled.map((item, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-6 px-8 text-xs font-bold uppercase tracking-[0.2em]"
            style={{ color: MUTED }}
          >
            <span
              className="inline-block w-1.5 h-1.5 rounded-full"
              style={{ background: ACCENT }}
            />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── Nav ──────────────────────────────────────────────────────────────────────

function NavBar() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-10 h-14 transition-all duration-300"
      style={{
        background: scrolled ? "rgba(0,0,0,0.92)" : BLACK,
        backdropFilter: scrolled ? "blur(16px)" : "none",
        borderBottom: `1px solid ${FAINT}`,
      }}
    >
      <div className="flex items-center gap-2.5">
        <span className="text-white font-black text-lg tracking-tight">ATELIER</span>
        <span className="w-1.5 h-1.5 rounded-sm" style={{ background: ACCENT }} />
      </div>

      <div
        className="hidden md:flex items-center gap-8 text-xs font-semibold uppercase tracking-[0.15em]"
        style={{ color: MUTED }}
      >
        <a href="#features" className="hover:text-white transition-colors">
          Features
        </a>
        <a href="#workflow" className="hover:text-white transition-colors">
          Workflow
        </a>
        <a href="#pricing" className="hover:text-white transition-colors">
          Pricing
        </a>
        <a href="#docs" className="hover:text-white transition-colors">
          Docs
        </a>
      </div>

      <div className="flex items-center gap-3">
        <Link
          href="/leads"
          className="hidden md:block px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.15em] border transition-colors hover:bg-white hover:text-black"
          style={{ color: WHITE, borderColor: FAINT }}
        >
          Sign In
        </Link>
        <Link
          href="/leads"
          className="px-4 py-1.5 text-xs font-black uppercase tracking-[0.15em] transition-all hover:opacity-90"
          style={{ background: ACCENT, color: WHITE }}
        >
          Dashboard
        </Link>
      </div>
    </nav>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────

function HeroSection() {
  return (
    <section
      className="relative min-h-screen flex flex-col justify-end pb-24 px-6 md:px-10 pt-14 overflow-hidden"
      style={{ background: BLACK }}
    >
      {/* Background texture blob */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute top-0 right-0 w-[65%] h-full opacity-60"
          style={{
            background:
              "radial-gradient(ellipse 80% 70% at 75% 30%, rgba(160,40,10,0.55) 0%, rgba(80,10,5,0.3) 40%, transparent 70%)",
          }}
        />
        <div
          className="absolute bottom-0 left-0 w-[40%] h-[50%] opacity-20"
          style={{
            background:
              "radial-gradient(ellipse at 20% 80%, rgba(240,87,34,0.4) 0%, transparent 60%)",
          }}
        />
      </div>

      {/* Draft badge — Sanity-style browser chrome hint */}
      <div
        className="absolute top-20 left-6 md:left-10 flex items-center gap-2 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em]"
        style={{ color: ACCENT, border: `1px solid ${ACCENT}40`, background: `${ACCENT}10` }}
      >
        <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: ACCENT }} />
        Live Preview
      </div>

      <div className="relative z-10 max-w-6xl">
        <h1
          className="font-black leading-[0.95] mb-8 tracking-[-0.02em]"
          style={{ fontSize: "clamp(3.2rem, 9vw, 9rem)", color: WHITE }}
        >
          Mirror how your
          <br />
          <span style={{ color: "rgba(255,255,255,0.35)" }}>design studio</span>
          <br />
          works.
        </h1>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <p className="text-base md:text-lg max-w-sm leading-relaxed" style={{ color: MUTED }}>
            Replace fragmented tools with one platform built for interior design studios. From first
            enquiry to final handover.
          </p>

          <div className="flex items-center gap-4 flex-wrap">
            <Link
              href="/leads"
              className="px-8 py-3.5 text-sm font-black uppercase tracking-[0.15em] transition-all hover:opacity-90"
              style={{ background: ACCENT, color: WHITE }}
            >
              Get Started Free
            </Link>
            <a
              href="#features"
              className="px-8 py-3.5 text-sm font-black uppercase tracking-[0.15em] border transition-all hover:bg-white hover:text-black"
              style={{ color: WHITE, borderColor: FAINT }}
            >
              See Features
            </a>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div
        className="absolute bottom-8 right-8 md:right-10 text-[10px] font-bold uppercase tracking-[0.3em] flex items-center gap-3"
        style={{ color: "rgba(255,255,255,0.2)" }}
      >
        Scroll
        <div className="w-8 h-px" style={{ background: "rgba(255,255,255,0.15)" }} />
      </div>
    </section>
  );
}

// ─── Feature Section (two-col) ────────────────────────────────────────────────

function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setInView(true);
      },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

function FeatureSplit({
  index,
  tag,
  headline,
  body,
  points,
  cta,
  card,
  flip,
}: {
  index: string;
  tag: string;
  headline: string;
  body: string;
  points: string[];
  cta: string;
  card: React.ReactNode;
  flip?: boolean;
}) {
  const { ref, inView } = useInView(0.15);

  return (
    <div
      ref={ref}
      className="border-b px-6 md:px-10 py-20 md:py-28"
      style={{ borderColor: FAINT, background: BLACK }}
    >
      <div
        className={`max-w-6xl mx-auto grid md:grid-cols-2 gap-16 md:gap-24 items-center ${flip ? "md:[&>*:first-child]:order-2" : ""}`}
      >
        {/* Text */}
        <div
          className={`transition-all duration-700 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
        >
          <div className="flex items-center gap-4 mb-8">
            <span
              className="text-[10px] font-black uppercase tracking-[0.3em]"
              style={{ color: "rgba(255,255,255,0.25)" }}
            >
              {index}
            </span>
            <div className="h-px flex-1" style={{ background: FAINT }} />
            <span
              className="text-[10px] font-black uppercase tracking-[0.3em]"
              style={{ color: ACCENT }}
            >
              {tag}
            </span>
          </div>

          <h2
            className="font-black leading-[1.0] mb-6 tracking-[-0.02em]"
            style={{ fontSize: "clamp(2rem, 4.5vw, 3.6rem)", color: WHITE }}
          >
            {headline}
          </h2>

          <p className="text-base leading-relaxed mb-8" style={{ color: MUTED }}>
            {body}
          </p>

          <ul className="space-y-3 mb-10">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-3">
                <span className="mt-1 text-xs" style={{ color: ACCENT }}>
                  ◆
                </span>
                <span
                  className="text-sm leading-relaxed"
                  style={{ color: "rgba(255,255,255,0.6)" }}
                >
                  {p}
                </span>
              </li>
            ))}
          </ul>

          <Link
            href="/leads"
            className="inline-flex items-center gap-2 px-6 py-3 text-xs font-black uppercase tracking-[0.2em] border transition-all hover:bg-white hover:text-black"
            style={{ color: WHITE, borderColor: "rgba(255,255,255,0.25)" }}
          >
            {cta} →
          </Link>
        </div>

        {/* Card */}
        <div
          className={`flex justify-center transition-all duration-700 delay-200 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
        >
          {card}
        </div>
      </div>
    </div>
  );
}

// ─── UI Cards ─────────────────────────────────────────────────────────────────

function LeadCard() {
  const statuses = [
    { label: "New", count: 4, color: "#FACC15" },
    { label: "Contacted", count: 7, color: "#60A5FA" },
    { label: "Qualified", count: 3, color: "#A78BFA" },
    { label: "Converted", count: 9, color: "#34D399" },
  ];
  return (
    <div
      className="w-full max-w-[360px] rounded-none overflow-hidden"
      style={{ background: "#0d0d0d", border: `1px solid ${FAINT}` }}
    >
      <div
        className="flex items-center justify-between px-5 py-3 border-b"
        style={{ borderColor: FAINT }}
      >
        <span
          className="text-[10px] font-black uppercase tracking-[0.2em]"
          style={{ color: MUTED }}
        >
          Lead Pipeline
        </span>
        <span
          className="text-[10px] font-bold px-2 py-0.5"
          style={{ background: `${ACCENT}20`, color: ACCENT }}
        >
          Live
        </span>
      </div>
      <div className="p-5 space-y-3">
        {statuses.map((s) => (
          <div key={s.label} className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-2 h-2 rounded-full" style={{ background: s.color }} />
              <span className="text-sm font-medium" style={{ color: "rgba(255,255,255,0.7)" }}>
                {s.label}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div
                className="w-20 h-1 rounded-full overflow-hidden"
                style={{ background: "rgba(255,255,255,0.07)" }}
              >
                <div
                  className="h-full rounded-full"
                  style={{ background: s.color, width: `${(s.count / 23) * 100}%` }}
                />
              </div>
              <span className="text-sm font-bold w-5 text-right" style={{ color: WHITE }}>
                {s.count}
              </span>
            </div>
          </div>
        ))}
      </div>
      <div
        className="px-5 py-4 border-t flex items-center justify-between"
        style={{ borderColor: FAINT }}
      >
        <div
          className="p-3 flex-1"
          style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${FAINT}` }}
        >
          <p className="text-[10px] uppercase tracking-wider mb-1" style={{ color: MUTED }}>
            Follow-up task
          </p>
          <p className="text-sm font-medium text-white">Call Priya to schedule site visit</p>
          <p className="text-[10px] mt-1" style={{ color: "rgba(255,255,255,0.25)" }}>
            Due: Tomorrow
          </p>
        </div>
      </div>
    </div>
  );
}

function AgentCard() {
  const items = [
    { name: "Wardrobe (sliding)", price: "₹1,20,000" },
    { name: "False ceiling (gypsum)", price: "₹45,000" },
    { name: "Flooring (Italian marble)", price: "₹1,08,000" },
    { name: "Wall panelling", price: "₹62,000" },
  ];
  return (
    <div
      className="w-full max-w-[380px] rounded-none overflow-hidden"
      style={{ background: "#0d0d0d", border: `1px solid ${FAINT}` }}
    >
      <div
        className="px-5 py-3 border-b flex items-center justify-between"
        style={{ borderColor: FAINT }}
      >
        <span
          className="text-[10px] font-black uppercase tracking-[0.2em]"
          style={{ color: MUTED }}
        >
          AI Quotation
        </span>
        <span
          className="text-[10px] font-bold px-2 py-0.5"
          style={{ background: "#10B98120", color: "#10B981" }}
        >
          Generated
        </span>
      </div>
      <div
        className="px-5 py-3 border-b text-sm"
        style={{ borderColor: FAINT, background: "rgba(255,255,255,0.02)" }}
      >
        <span style={{ color: MUTED }}>Prompt: </span>
        <span className="text-white">
          &ldquo;3BHK master bedroom, premium finish, Bangalore client&rdquo;
        </span>
      </div>
      <div className="p-5 space-y-2.5">
        {items.map((item) => (
          <div key={item.name} className="flex justify-between text-sm">
            <span style={{ color: "rgba(255,255,255,0.55)" }}>{item.name}</span>
            <span style={{ color: WHITE }}>{item.price}</span>
          </div>
        ))}
      </div>
      <div
        className="px-5 py-3 flex justify-between text-sm font-black border-t border-b"
        style={{ borderColor: FAINT }}
      >
        <span style={{ color: MUTED }}>Total</span>
        <span style={{ color: WHITE }}>₹3,35,000</span>
      </div>
      <div className="p-5 grid grid-cols-2 gap-2">
        <button
          className="py-2.5 text-xs font-black uppercase tracking-[0.15em] transition-colors"
          style={{ background: ACCENT, color: WHITE }}
        >
          Export PDF
        </button>
        <button
          className="py-2.5 text-xs font-black uppercase tracking-[0.15em] border transition-colors"
          style={{ color: MUTED, borderColor: FAINT }}
        >
          Edit Items
        </button>
      </div>
    </div>
  );
}

function ProjectCard() {
  const phases = [
    { label: "Site Survey", done: true },
    { label: "Design Approval", done: true },
    { label: "Procurement", done: false, active: true },
    { label: "Execution", done: false },
    { label: "Handover", done: false },
  ];
  return (
    <div
      className="w-full max-w-[360px] rounded-none overflow-hidden"
      style={{ background: "#0d0d0d", border: `1px solid ${FAINT}` }}
    >
      <div
        className="px-5 py-3 border-b flex items-center justify-between"
        style={{ borderColor: FAINT }}
      >
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] font-bold" style={{ color: MUTED }}>
            Sharma Residence
          </p>
          <p className="text-sm font-black text-white mt-0.5">Execution Phase</p>
        </div>
        <span
          className="text-[10px] font-bold px-2 py-0.5"
          style={{ background: "#FACC1515", color: "#FACC15" }}
        >
          Active
        </span>
      </div>
      <div className="p-5">
        <div className="flex items-center gap-0 mb-6">
          {phases.map((p, i) => (
            <div key={p.label} className="flex-1 flex flex-col items-center">
              <div
                className="w-full h-0.5 mb-2"
                style={{
                  background: p.done ? ACCENT : p.active ? `${ACCENT}40` : "rgba(255,255,255,0.07)",
                }}
              />
              <div
                className="w-2 h-2 rounded-full mb-1.5"
                style={{
                  background: p.done ? ACCENT : p.active ? `${ACCENT}60` : "rgba(255,255,255,0.1)",
                  outline: p.active ? `2px solid ${ACCENT}40` : "none",
                  outlineOffset: "2px",
                }}
              />
              <span
                className="text-[9px] font-bold uppercase tracking-wide text-center leading-tight"
                style={{
                  color: p.done
                    ? ACCENT
                    : p.active
                      ? "rgba(255,255,255,0.6)"
                      : "rgba(255,255,255,0.2)",
                }}
              >
                {p.label}
              </span>
            </div>
          ))}
        </div>
        <div className="space-y-2">
          {[
            { t: "Electrical rough-in", s: "Done", c: "#34D399" },
            { t: "False ceiling framing", s: "In Progress", c: "#FACC15" },
            { t: "Flooring — Master BR", s: "Pending", c: "rgba(255,255,255,0.2)" },
          ].map((row) => (
            <div
              key={row.t}
              className="flex items-center justify-between py-2.5 border-b"
              style={{ borderColor: "rgba(255,255,255,0.05)" }}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: row.c }} />
                <span className="text-sm" style={{ color: "rgba(255,255,255,0.65)" }}>
                  {row.t}
                </span>
              </div>
              <span className="text-xs font-bold" style={{ color: row.c }}>
                {row.s}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Numbered Feature Strip (Sanity "Content Agent" section) ──────────────────

function NumberedFeatures() {
  const [active, setActive] = useState(0);
  const { ref, inView } = useInView(0.1);

  const features = [
    {
      num: "01",
      label: "Lead-to-Project",
      headline: "Never lose a lead again.",
      body: "Capture enquiries, assign follow-up tasks, log every call, and convert qualified leads into projects in one click. No more sticky notes or missed WhatsApp messages.",
    },
    {
      num: "02",
      label: "AI Quotations",
      headline: "Describe it. Get the quote.",
      body: "Tell the AI assistant what the client needs — rooms, finishes, budget — and it generates a fully itemised quotation instantly. Export a professional PDF in one click.",
    },
    {
      num: "03",
      label: "Project Control",
      headline: "Every project, perfectly orchestrated.",
      body: "Track phases from design approval through execution to handover. Assign tasks to your team, manage vendor deliveries, and keep clients in the loop.",
    },
    {
      num: "04",
      label: "Finance & Payments",
      headline: "Milestone payments, always on time.",
      body: "Set payment milestones tied to project phases. Track what's collected, what's due, and get a real-time P&L per project — all without opening a spreadsheet.",
    },
    {
      num: "05",
      label: "Vendor Network",
      headline: "One directory for every supplier.",
      body: "Manage your vendor relationships, compare quotes, track purchase orders, and link materials to specific projects — all in one place.",
    },
  ];

  return (
    <section
      ref={ref}
      id="workflow"
      className="border-b px-6 md:px-10 py-20 md:py-28"
      style={{ borderColor: FAINT, background: BLACK }}
    >
      <div className="max-w-6xl mx-auto">
        <div className="mb-16">
          <p
            className="text-[10px] font-black uppercase tracking-[0.3em] mb-4"
            style={{ color: ACCENT }}
          >
            Atelier Workflow
          </p>
          <h2
            className="font-black leading-[1.0] tracking-[-0.02em]"
            style={{ fontSize: "clamp(2.2rem, 5vw, 4.5rem)", color: WHITE }}
          >
            Studio operations
            <br />
            <span style={{ color: "rgba(255,255,255,0.35)" }}>without the busywork.</span>
          </h2>
        </div>

        <div
          className={`grid md:grid-cols-[280px_1fr] gap-12 md:gap-20 transition-all duration-700 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
        >
          {/* Sidebar nav */}
          <div className="space-y-1">
            {features.map((f, i) => (
              <button
                key={f.num}
                onClick={() => setActive(i)}
                className="w-full text-left flex items-center gap-4 px-4 py-3.5 transition-all"
                style={{
                  background: active === i ? "rgba(255,255,255,0.05)" : "transparent",
                  borderLeft: active === i ? `2px solid ${ACCENT}` : "2px solid transparent",
                }}
              >
                <span
                  className="text-[10px] font-black tabular-nums"
                  style={{ color: active === i ? ACCENT : "rgba(255,255,255,0.2)" }}
                >
                  {f.num}
                </span>
                <span
                  className="text-xs font-black uppercase tracking-[0.15em]"
                  style={{ color: active === i ? WHITE : "rgba(255,255,255,0.35)" }}
                >
                  {f.label}
                </span>
              </button>
            ))}
          </div>

          {/* Content panel */}
          <div className="md:border-l pl-0 md:pl-12" style={{ borderColor: FAINT }}>
            {features.map((f, i) => (
              <div
                key={f.num}
                className={`transition-all duration-400 ${active === i ? "block" : "hidden"}`}
              >
                <p
                  className="text-[10px] font-black uppercase tracking-[0.25em] mb-5"
                  style={{ color: ACCENT }}
                >
                  {f.label}
                </p>
                <h3
                  className="font-black leading-[1.05] mb-6 tracking-[-0.02em]"
                  style={{ fontSize: "clamp(1.8rem, 3.5vw, 3rem)", color: WHITE }}
                >
                  {f.headline}
                </h3>
                <p className="text-base leading-relaxed mb-10" style={{ color: MUTED }}>
                  {f.body}
                </p>
                <Link
                  href="/leads"
                  className="inline-flex items-center gap-2 px-6 py-3 text-xs font-black uppercase tracking-[0.2em] transition-all hover:opacity-80"
                  style={{ background: ACCENT, color: WHITE }}
                >
                  {f.label} →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Stats ────────────────────────────────────────────────────────────────────

function StatsSection() {
  const { ref, inView } = useInView();
  const stats = [
    { value: "500+", label: "Projects managed" },
    { value: "50+", label: "Design studios" },
    { value: "₹12Cr+", label: "Quotations generated" },
    { value: "4.9 ★", label: "Average rating" },
  ];

  return (
    <section
      className="px-6 md:px-10 py-20 border-b"
      style={{ background: BLACK, borderColor: FAINT }}
    >
      <div ref={ref} className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-12">
        {stats.map((s, i) => (
          <div
            key={s.label}
            className={`transition-all duration-700 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
            style={{ transitionDelay: `${i * 80}ms` }}
          >
            <p
              className="font-black leading-none mb-3 tracking-[-0.02em]"
              style={{ fontSize: "clamp(2rem, 4vw, 3.5rem)", color: WHITE }}
            >
              {s.value}
            </p>
            <p className="text-xs font-bold uppercase tracking-[0.15em]" style={{ color: MUTED }}>
              {s.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── CTA ──────────────────────────────────────────────────────────────────────

function CTASection() {
  const { ref, inView } = useInView();

  return (
    <section
      id="pricing"
      className="px-6 md:px-10 py-28 md:py-36 border-b"
      style={{ background: BLACK, borderColor: FAINT }}
    >
      <div
        ref={ref}
        className={`max-w-4xl transition-all duration-700 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
      >
        <p
          className="text-[10px] font-black uppercase tracking-[0.3em] mb-6"
          style={{ color: ACCENT }}
        >
          Get Started
        </p>
        <h2
          className="font-black leading-[1.0] mb-8 tracking-[-0.02em]"
          style={{ fontSize: "clamp(2.5rem, 6vw, 6rem)", color: WHITE }}
        >
          Ready to run your studio smarter?
        </h2>
        <p className="text-lg mb-12 max-w-lg leading-relaxed" style={{ color: MUTED }}>
          Join interior design studios using Atelier to close more projects, deliver faster, and
          keep clients delighted throughout.
        </p>
        <div className="flex items-center gap-4 flex-wrap">
          <Link
            href="/leads"
            className="px-10 py-4 text-sm font-black uppercase tracking-[0.15em] transition-all hover:opacity-90"
            style={{ background: ACCENT, color: WHITE }}
          >
            Start Free Trial
          </Link>
          <Link
            href="/leads"
            className="px-10 py-4 text-sm font-black uppercase tracking-[0.15em] border transition-all hover:bg-white hover:text-black"
            style={{ color: WHITE, borderColor: "rgba(255,255,255,0.2)" }}
          >
            Request Demo
          </Link>
        </div>
        <p
          className="mt-6 text-xs font-bold uppercase tracking-[0.2em]"
          style={{ color: "rgba(255,255,255,0.18)" }}
        >
          No credit card required · 14-day free trial
        </p>
      </div>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────

function Footer() {
  const cols = [
    {
      heading: "Product",
      links: ["Lead CRM", "AI Quotations", "Project Execution", "Payments", "Finance", "Inventory"],
    },
    {
      heading: "Solutions",
      links: ["Residential Studios", "Commercial Firms", "Freelance Designers", "Enterprise"],
    },
    {
      heading: "Resources",
      links: ["Documentation", "API Reference", "Blog", "Changelog", "Status"],
    },
    {
      heading: "Company",
      links: ["About", "Pricing", "Privacy Policy", "Terms of Service", "Contact"],
    },
  ];

  return (
    <footer
      className="px-6 md:px-10 pt-16 pb-10"
      style={{ background: BLACK, borderTop: `1px solid ${FAINT}` }}
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10 mb-16">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <span className="font-black text-xl tracking-tight text-white">ATELIER</span>
              <span className="w-1.5 h-1.5 rounded-sm" style={{ background: ACCENT }} />
            </div>
            <p className="text-xs leading-relaxed" style={{ color: MUTED }}>
              The operating system for interior design studios.
            </p>
          </div>

          {cols.map((col) => (
            <div key={col.heading}>
              <p
                className="text-[10px] font-black uppercase tracking-[0.2em] mb-4"
                style={{ color: "rgba(255,255,255,0.3)" }}
              >
                {col.heading}
              </p>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="text-sm transition-colors hover:text-white"
                      style={{ color: MUTED }}
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div
          className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pt-8 border-t"
          style={{ borderColor: FAINT }}
        >
          <p
            className="text-xs font-bold uppercase tracking-[0.2em]"
            style={{ color: "rgba(255,255,255,0.2)" }}
          >
            © ATELIER 2026
          </p>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
            <span
              className="text-xs font-bold uppercase tracking-[0.15em]"
              style={{ color: "rgba(255,255,255,0.25)" }}
            >
              All Systems Operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <main
      style={{ background: BLACK, fontFamily: "var(--font-geist-sans, system-ui, sans-serif)" }}
    >
      <NavBar />
      <HeroSection />
      <Ticker />
      <FeatureSplit
        index="01"
        tag="Lead Management"
        headline="Never lose a lead again."
        body="Log enquiries, assign follow-up tasks, record call notes, and convert qualified leads to projects — all from one place."
        points={[
          "Full lead pipeline with status tracking",
          "Call log with timestamps and notes",
          "One-click conversion to project",
          "Follow-up task auto-creation",
        ]}
        cta="Explore Lead CRM"
        card={<LeadCard />}
      />
      <FeatureSplit
        index="02"
        tag="AI Quotations"
        headline="Describe it. Get the quote."
        body="Tell the AI what the client needs and it generates a complete, itemised quotation instantly. Export a professional PDF in one click."
        points={[
          "Natural language quotation generation",
          "Section + room based line items",
          "Client view vs. vendor view PDFs",
          "Per-item margin and discount controls",
        ]}
        cta="Explore Quotations"
        card={<AgentCard />}
        flip
      />
      <FeatureSplit
        index="03"
        tag="Project Execution"
        headline="Every project, perfectly tracked."
        body="Track project phases, assign tasks to your team, manage vendor deliveries, and keep clients updated — in one unified timeline."
        points={[
          "Phase-based project lifecycle",
          "Task board with priority and due dates",
          "Milestone-based payment collection",
          "Team assignment and progress visibility",
        ]}
        cta="Explore Projects"
        card={<ProjectCard />}
      />
      <NumberedFeatures />
      <StatsSection />
      <CTASection />
      <Footer />
    </main>
  );
}
