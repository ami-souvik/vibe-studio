"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const ACCENT = "#7C6AF7";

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

function ScrambleText({ text, trigger }: { text: string; trigger: boolean }) {
  const [display, setDisplay] = useState(text);
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  useEffect(() => {
    if (!trigger) return;
    let frame = 0;
    const total = 22;
    const id = setInterval(() => {
      frame++;
      setDisplay(
        text
          .split("")
          .map((ch, i) => {
            if (ch === " ") return " ";
            if (frame / total > i / text.length) return ch;
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join("")
      );
      if (frame >= total) clearInterval(id);
    }, 40);
    return () => clearInterval(id);
  }, [trigger, text]);
  return <>{display}</>;
}

function NavBar() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);
  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 flex justify-between md:grid md:grid-cols-3 px-8 py-4 transition-all duration-300"
      style={{
        background: scrolled ? "rgba(0,0,0,0.88)" : "transparent",
        backdropFilter: scrolled ? "blur(14px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(255,255,255,0.06)" : "none",
      }}
    >
      <div className="flex items-center gap-2">
        <span className="text-white font-bold text-xl tracking-tight">Atelier.</span>
        <span className="w-2 h-2 rounded-sm" style={{ background: ACCENT }} />
      </div>
      <div
        className="hidden md:flex items-center justify-center gap-8"
        style={{ color: "rgba(255,255,255,0.55)" }}
      >
        <a href="#features" className="hover:text-white transition-colors">
          Features
        </a>
        <a href="#how-it-works" className="hover:text-white transition-colors">
          How It Works
        </a>
        <a href="#pricing" className="hover:text-white transition-colors">
          Pricing
        </a>
      </div>
      <div className="flex items-center justify-end gap-3">
        <Link
          href="/leads"
          className="px-3 py-1.5 transition-colors"
          style={{ color: "rgba(255,255,255,0.6)" }}
        >
          Sign In
        </Link>
        <Link
          href="/leads"
          className="font-semibold px-4 py-2 transition-all hover:opacity-90"
          style={{ background: ACCENT, color: "#fff" }}
        >
          Get Started
        </Link>
      </div>
    </nav>
  );
}

function HeroSection() {
  const [scramble, setScramble] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setScramble(true), 400);
    return () => clearTimeout(t);
  }, []);

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center bg-black text-center px-6 overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full opacity-8 blur-[140px]"
          style={{ background: `radial-gradient(circle, ${ACCENT}, transparent 70%)` }}
        />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto">
        <div
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-10 text-xs font-medium uppercase tracking-[0.25em]"
          style={{ background: `${ACCENT}18`, color: ACCENT, border: `1px solid ${ACCENT}30` }}
        >
          Atelier Operating System
        </div>

        <h1
          className="font-bold leading-[1.05] mb-6 select-none"
          style={{ fontSize: "clamp(2.8rem, 7.5vw, 7rem)" }}
        >
          <span className="block" style={{ color: "rgba(255,255,255,0.25)" }}>
            <ScrambleText text="The future" trigger={scramble} />
          </span>
          <span className="block" style={{ color: "rgba(255,255,255,0.25)" }}>
            <ScrambleText text="of interior design" trigger={scramble} />
          </span>
          <span className="block text-white flex items-center justify-center gap-3 flex-wrap">
            <span style={{ color: "rgba(255,255,255,0.9)" }}>is</span>
            <span className="inline-flex items-center gap-2">
              <svg width="0.8em" height="0.8em" viewBox="0 0 48 48" fill="none">
                <circle cx="24" cy="24" r="18" stroke={ACCENT} strokeWidth="3" opacity="0.5" />
                <circle cx="24" cy="24" r="10" stroke={ACCENT} strokeWidth="3" opacity="0.8" />
                <circle cx="24" cy="24" r="4" fill={ACCENT} />
              </svg>
              <span style={{ color: ACCENT }}>human</span>
            </span>
            <span style={{ color: "rgba(255,255,255,0.6)" }}>+</span>
            <span className="inline-flex items-center gap-2">
              <svg width="0.7em" height="0.7em" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 2l2.09 6.43H21l-5.47 3.97 2.09 6.43L12 14.9l-5.62 3.93 2.09-6.43L3 8.43h6.91z"
                  fill={ACCENT}
                />
              </svg>
              <span>AI</span>
            </span>
          </span>
        </h1>

        <p
          className="text-lg max-w-lg mx-auto mb-10 leading-relaxed"
          style={{ color: "rgba(255,255,255,0.42)" }}
        >
          Replace fragmented tools with one unified platform. Manage leads, projects, quotations,
          and payments — from first call to final handover.
        </p>

        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link
            href="/leads"
            className="px-8 py-3.5 font-semibold transition-all duration-200 hover:opacity-90 hover:-translate-y-0.5"
            style={{
              background: "transparent",
              color: "#fff",
              border: `1.5px solid ${ACCENT}`,
              boxShadow: `0 0 24px ${ACCENT}35`,
            }}
          >
            Start Free Trial
          </Link>
          <a
            href="#how-it-works"
            className="px-8 py-3.5 font-semibold transition-colors"
            style={{ color: "rgba(255,255,255,0.45)" }}
          >
            See how it works →
          </a>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
        <span className="tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.2)" }}>
          Scroll
        </span>
        <div className="w-px h-8 bg-gradient-to-b from-white/15 to-transparent" />
      </div>
    </section>
  );
}

function ChooseSection() {
  const { ref, inView } = useInView();

  const cards = [
    {
      title: "For Studio Owners",
      subtitle: "Full visibility, zero chaos",
      items: [
        "Track every lead from enquiry to close",
        "Live project status across all sites",
        "Profit & loss per project, in real time",
        "AI-generated quotations in seconds",
      ],
      cta: "Explore Studio Dashboard",
      ctaStyle: { background: ACCENT, color: "#fff" },
      bg: "#0f0f12",
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke={ACCENT}
          strokeWidth="1.8"
        >
          <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      ),
    },
    {
      title: "For Design Teams",
      subtitle: "Less admin, more design",
      items: [
        "Assign tasks with due dates & subtasks",
        "Site visit forms with photos & measurements",
        "Document management per room",
        "Client-ready quotation PDFs instantly",
      ],
      cta: "Explore Team Tools",
      ctaStyle: {
        background: "transparent",
        color: "#fff",
        border: "1px solid rgba(255,255,255,0.18)",
      },
      bg: "#16161c",
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="1.8"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
        </svg>
      ),
    },
  ];

  return (
    <section id="features" ref={ref} className="bg-white py-12 px-6">
      <div className="max-w-5xl mx-auto">
        <div
          className={`text-center mb-12 transition-all duration-700 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
        >
          <h2 className="text-4xl md:text-5xl font-bold text-zinc-900 mb-4">
            Choose Your <span style={{ color: ACCENT }}>Path</span>
          </h2>
          <p className="text-zinc-500 text-lg max-w-md mx-auto">
            Built for every role in your interior design studio
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {cards.map((card, i) => (
            <div
              key={card.title}
              className={`rounded-2xl p-8 flex flex-col justify-between min-h-[400px] transition-all duration-700 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
              style={{ background: card.bg, transitionDelay: `${i * 150}ms` }}
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <p className="text-white font-semibold text-xl mb-1">{card.title}</p>
                    <p style={{ color: "rgba(255,255,255,0.4)" }}>{card.subtitle}</p>
                  </div>
                  <div
                    className="w-10 h-10 flex items-center justify-center"
                    style={{ background: i === 0 ? `${ACCENT}20` : "rgba(255,255,255,0.05)" }}
                  >
                    {card.icon}
                  </div>
                </div>
                <ul className="space-y-2.5 mb-8">
                  {card.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5"
                      style={{ color: "rgba(255,255,255,0.6)" }}
                    >
                      <span
                        className="mt-0.5"
                        style={{ color: i === 0 ? ACCENT : "rgba(255,255,255,0.25)" }}
                      >
                        ✦
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/leads"
                className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold transition-all hover:opacity-90"
                style={card.ctaStyle}
              >
                {card.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeatureRow({
  tag,
  title,
  accent,
  body,
  dark,
  card,
  flip,
}: {
  tag: string;
  title: string;
  accent: string;
  body: string;
  dark: boolean;
  card: React.ReactNode;
  flip?: boolean;
}) {
  const { ref, inView } = useInView(0.2);
  const textColor = dark ? "text-white" : "text-zinc-900";
  const subtitleColor = dark ? "rgba(255,255,255,0.45)" : "rgba(0,0,0,0.45)";

  return (
    <div ref={ref} className={`flex items-center px-6 py-24 ${dark ? "bg-black" : "bg-white"}`}>
      <div
        className={`max-w-5xl mx-auto w-full grid md:grid-cols-2 gap-16 items-center ${flip ? "md:[&>*:first-child]:order-2" : ""}`}
      >
        <div
          className={`transition-all duration-700 ${inView ? "opacity-100 translate-x-0" : flip ? "opacity-0 translate-x-8" : "opacity-0 -translate-x-8"}`}
        >
          <p
            className="text-sm uppercase tracking-[0.25em] font-medium mb-4"
            style={{ color: ACCENT }}
          >
            {tag}
          </p>
          <h2 className={`text-4xl md:text-5xl font-bold mb-5 leading-tight ${textColor}`}>
            <span style={{ color: ACCENT }}>{accent}</span>
            {title}
          </h2>
          <p className="leading-relaxed" style={{ color: subtitleColor }}>
            {body}
          </p>
        </div>

        <div
          className={`flex justify-center transition-all duration-700 delay-200 ${inView ? "opacity-100 translate-x-0" : flip ? "opacity-0 -translate-x-8" : "opacity-0 translate-x-8"}`}
        >
          <div className="relative">
            <div
              className="absolute -inset-10 rounded-3xl opacity-15 blur-3xl"
              style={{ background: ACCENT }}
            />
            <div className="relative">{card}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LeadCard() {
  return (
    <div className="rounded-2xl p-5 text-sm w-72" style={{ background: "#111113" }}>
      <div className="flex items-center gap-2 mb-4">
        <div className="w-2 h-2 rounded-full bg-green-400" />
        <span style={{ color: "rgba(255,255,255,0.5)" }}>New Lead · Just now</span>
      </div>
      <p className="text-lg text-white font-medium mb-1">Priya Sharma</p>
      <p className="mb-4" style={{ color: "rgba(255,255,255,0.35)" }}>
        3BHK apartment · Koramangala · ₹18L budget
      </p>
      <div className="flex gap-2 mb-4">
        <span
          className="px-2 py-0.5 rounded-md text-sm"
          style={{ background: `${ACCENT}25`, color: ACCENT }}
        >
          New
        </span>
        <span
          className="px-2 py-0.5 rounded-md text-sm"
          style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.4)" }}
        >
          Site Visit Pending
        </span>
      </div>
      <div
        className="p-3 mt-2"
        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
      >
        <p style={{ color: "rgba(255,255,255,0.35)" }} className="mb-1">
          Follow-up task
        </p>
        <p className="text-white">Call client to schedule site visit</p>
        <p className="mt-1" style={{ color: "rgba(255,255,255,0.25)" }}>
          Due: Tomorrow
        </p>
      </div>
    </div>
  );
}

function ProjectCard() {
  const tasks = [
    { label: "Electrical work", status: "Done", color: "#22c55e" },
    { label: "False ceiling", status: "In Progress", color: "#eab308" },
    { label: "Painting", status: "Pending", color: "rgba(255,255,255,0.2)" },
  ];
  return (
    <div
      className="rounded-2xl p-6 w-72"
      style={{ background: "#1a1a22", border: "1px solid rgba(255,255,255,0.07)" }}
    >
      <p className="text-sm mb-1" style={{ color: "rgba(255,255,255,0.4)" }}>
        Project · Sharma Residence
      </p>
      <p className="text-white font-semibold mb-4">EXECUTION Phase</p>
      <div className="space-y-2.5 mb-5">
        {tasks.map((t) => (
          <div key={t.label} className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: t.color }} />
              <span className="text-sm" style={{ color: "rgba(255,255,255,0.65)" }}>
                {t.label}
              </span>
            </div>
            <span className="text-sm" style={{ color: "rgba(255,255,255,0.3)" }}>
              {t.status}
            </span>
          </div>
        ))}
      </div>
      <div className="p-3 flex items-center gap-3" style={{ background: "rgba(255,255,255,0.04)" }}>
        <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-sm text-white font-bold">
          R
        </div>
        <div>
          <p className="text-sm text-white">Rahul (Site Supervisor)</p>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.3)" }}>
            Updated 2h ago
          </p>
        </div>
      </div>
    </div>
  );
}

function QuoteCard() {
  return (
    <div className="rounded-2xl p-5 w-72" style={{ background: "#111113" }}>
      <div className="flex items-center gap-2 mb-4">
        <div
          className="w-6 h-6 rounded-md flex items-center justify-center"
          style={{ background: ACCENT }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="white">
            <path d="M12 2l2.09 6.43H21l-5.47 3.97 2.09 6.43L12 14.9l-5.62 3.93 2.09-6.43L3 8.43h6.91z" />
          </svg>
        </div>
        <span className="text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>
          AI Quotation · Generated
        </span>
      </div>
      <p className="text-white font-medium mb-3">Master Bedroom Package</p>
      <div className="space-y-1.5 mb-4">
        {[
          { name: "Wardrobe", price: "₹1,20,000" },
          { name: "False ceiling", price: "₹45,000" },
          { name: "Flooring", price: "₹78,000" },
        ].map((item) => (
          <div
            key={item.name}
            className="flex justify-between text-sm"
            style={{ color: "rgba(255,255,255,0.45)" }}
          >
            <span>{item.name}</span>
            <span>{item.price}</span>
          </div>
        ))}
      </div>
      <div
        className="border-t pt-3 flex justify-between text-sm"
        style={{ borderColor: "rgba(255,255,255,0.08)" }}
      >
        <span style={{ color: "rgba(255,255,255,0.4)" }}>Total</span>
        <span className="text-white font-bold">₹2,43,000</span>
      </div>
      <div
        className="mt-3 px-4 py-2 text-center text-sm font-semibold"
        style={{ background: `${ACCENT}22`, color: ACCENT }}
      >
        Export as PDF
      </div>
    </div>
  );
}

function FeaturesSection() {
  return (
    <section id="how-it-works">
      <FeatureRow
        tag="Lead Management"
        title=" lose a lead again."
        accent="Never"
        body="Log enquiries, assign follow-up tasks, record call notes, and convert qualified leads to projects — all from one place. No more sticky notes or missed WhatsApp messages."
        dark={true}
        card={<LeadCard />}
      />
      <FeatureRow
        tag="Project Execution"
        title=" project, perfectly orchestrated."
        accent="Every"
        body="Track project phases, assign tasks to your team, manage vendor deliveries, and keep clients updated — in one unified timeline everyone can see."
        dark={false}
        card={<ProjectCard />}
        flip
      />
      <FeatureRow
        tag="AI Quotations"
        title=" it. Get the quote."
        accent="Describe"
        body="Tell the AI what the client needs — rooms, materials, finishes — and it generates a complete, itemized quotation instantly. Export as a professional PDF in one click."
        dark={true}
        card={<QuoteCard />}
      />
    </section>
  );
}

function StatsSection() {
  const { ref, inView } = useInView();
  const stats = [
    { value: "500+", label: "Projects managed" },
    { value: "50+", label: "Design studios" },
    { value: "₹12Cr+", label: "Quotations generated" },
    { value: "4.9★", label: "Average rating" },
  ];
  return (
    <section className="bg-black py-24 px-6">
      <div className="max-w-4xl mx-auto" ref={ref}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={`text-center transition-all duration-700 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              <p className="text-4xl font-bold text-white mb-2">{s.value}</p>
              <p style={{ color: "rgba(255,255,255,0.35)" }}>{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTASection() {
  const { ref, inView } = useInView();
  return (
    <section id="pricing" className="bg-black py-32 px-6">
      <div
        ref={ref}
        className={`max-w-2xl mx-auto text-center transition-all duration-700 ${inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
      >
        <h2 className="text-4xl md:text-5xl font-bold text-white mb-5 leading-tight">
          Ready to run your studio <span style={{ color: ACCENT }}>smarter?</span>
        </h2>
        <p className="text-lg mb-10" style={{ color: "rgba(255,255,255,0.45)" }}>
          Join interior design studios already using RYV to close more projects and deliver faster.
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link
            href="/leads"
            className="px-10 py-4 text-base font-semibold transition-all hover:opacity-90 hover:-translate-y-0.5"
            style={{ background: ACCENT, color: "#fff", boxShadow: `0 8px 32px ${ACCENT}45` }}
          >
            Start Free Trial
          </Link>
          <Link
            href="/leads"
            className="px-10 py-4 text-base font-semibold transition-colors"
            style={{
              color: "rgba(255,255,255,0.55)",
              border: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            Request a Demo
          </Link>
        </div>
        <p className="mt-6" style={{ color: "rgba(255,255,255,0.2)" }}>
          No credit card required · 14-day free trial
        </p>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer
      className="bg-black px-8 py-10"
      style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
    >
      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="flex items-center gap-2">
          <span className="text-white font-bold text-xl">Atelier.</span>
          <span className="w-1.5 h-1.5 rounded-sm" style={{ background: ACCENT }} />
        </div>
        <div
          className="flex items-center md:justify-center gap-6 text-sm"
          style={{ color: "rgba(255,255,255,0.3)" }}
        >
          <a href="#" className="hover:text-white transition-colors">
            Privacy
          </a>
          <a href="#" className="hover:text-white transition-colors">
            Terms
          </a>
          <a href="#" className="hover:text-white transition-colors">
            Contact
          </a>
        </div>
        <p
          className="flex items-center md:justify-end gap-6 text-sm"
          style={{ color: "rgba(255,255,255,0.18)" }}
        >
          © 2024 Atelier Operating System
        </p>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  return (
    <main className="bg-black">
      <NavBar />
      <HeroSection />
      <ChooseSection />
      <FeaturesSection />
      <StatsSection />
      <CTASection />
      <Footer />
    </main>
  );
}
