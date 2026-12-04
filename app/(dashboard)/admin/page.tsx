"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { SidekickBadgeIcon } from "@polaris-frame/ui";
import { PRODUCTS } from "@/data/zeyraglow/products";

const QUICK_PROMPTS = [
  "Summarize today's UAE orders",
  "Top-selling Atelier product",
  "Check active discount codes",
];

export default function AdminHomePage() {
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState<string | null>(null);

  function answerPrompt(text: string) {
    const q = text.toLowerCase();
    if (q.includes("order")) {
      setReply(
        "2 unfulfilled orders need dispatch today: #1014 (Amira Al Maktoum, Dubai — AED 248) and #1011 (Sara Al Suwaidi, Dubai — AED 136)."
      );
    } else if (q.includes("product") || q.includes("top")) {
      setReply(
        "Glow Nila Body Cream (200ml, AED 129) is #1 this month with 42 units sold (AED 5,418), followed by Glow Nila Body Scrub (36 units, AED 4,284)."
      );
    } else if (q.includes("discount") || q.includes("promo")) {
      setReply(
        "GLOW15 (15% off) has 28 uses and FREESHIP199 (Free UAE delivery over AED 199) has 64 uses."
      );
    } else {
      setReply(
        "Atelier has 4 active Moroccan Nila essentials, AED 12,658 in 30-day gross sales, and a 34% returning customer rate across the UAE."
      );
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;
    answerPrompt(prompt);
  }

  return (
    <div>
      {/* Top status bar matching Shopify screenshot */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "16px",
          flexWrap: "wrap",
          gap: "10px",
        }}
      >
        <div style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
          <span className="zg-status-pill">
            <span className="zg-dot zg-dot--green" />
            Storefront live
          </span>
          <Link href="/" className="zg-btn zg-btn--primary" style={{ height: "28px" }}>
            Open Atelier
          </Link>
        </div>
        <span style={{ fontSize: "12px", color: "#616161" }}>
          Primary market: United Arab Emirates (AED)
        </span>
      </div>

      {/* Centered Welcome & Inline Sidekick */}
      <section className="zg-home-hero">
        <h1 className="zg-home-greeting">
          Welcome to Shopify
          <br />
          Let&apos;s manage <span className="zg-home-greeting-store">Atelier</span>
        </h1>

        <form className="zg-sidekick-box" onSubmit={handleSubmit}>
          <input
            type="text"
            className="zg-sidekick-input"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Work with Sidekick"
            aria-label="Work with Sidekick"
          />
          <div className="zg-sidekick-toolbar">
            <SidekickBadgeIcon size={20} />
            <div style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
              <button
                type="button"
                className="zg-btn zg-btn--subtle"
                style={{ height: "26px", fontSize: "12px" }}
                onClick={() => {
                  const sample = "Summarize today's UAE orders";
                  setPrompt(sample);
                  answerPrompt(sample);
                }}
              >
                Recents
              </button>
              <button
                type="submit"
                className="zg-btn zg-btn--primary"
                style={{ height: "26px", fontSize: "12px" }}
              >
                Ask
              </button>
            </div>
          </div>
        </form>

        <div className="zg-sidekick-chip-row">
          {QUICK_PROMPTS.map((chip) => (
            <button
              key={chip}
              type="button"
              className="zg-sidekick-chip"
              onClick={() => {
                setPrompt(chip);
                answerPrompt(chip);
              }}
            >
              {chip}
            </button>
          ))}
        </div>

        {reply ? (
          <div
            style={{
              marginTop: "14px",
              padding: "12px 16px",
              borderRadius: "14px",
              background: "#f7f7f7",
              border: "1px solid rgba(0,0,0,0.07)",
              textAlign: "left",
              fontSize: "13px",
              color: "#101010",
            }}
          >
            {reply}
          </div>
        ) : null}
      </section>

      {/* Store KPI Summary */}
      <div className="zg-kpi-grid">
        <div className="zg-kpi-card">
          <span className="zg-kpi-label">Gross sales (30d)</span>
          <span className="zg-kpi-value">AED 12,658</span>
          <span className="zg-kpi-delta">+18.4% vs prior 30 days</span>
        </div>
        <div className="zg-kpi-card">
          <span className="zg-kpi-label">Orders</span>
          <span className="zg-kpi-value">126</span>
          <span className="zg-kpi-delta">2 awaiting fulfillment</span>
        </div>
        <div className="zg-kpi-card">
          <span className="zg-kpi-label">Returning customers</span>
          <span className="zg-kpi-value">34.2%</span>
          <span className="zg-kpi-delta">Dubai &amp; Abu Dhabi top regions</span>
        </div>
        <div className="zg-kpi-card">
          <span className="zg-kpi-label">Active SKUs</span>
          <span className="zg-kpi-value">{PRODUCTS.length}</span>
          <span className="zg-kpi-delta">173 total units in stock</span>
        </div>
      </div>

      {/* Store Cards Grid (Polaris 20px-radius cards) */}
      <h2 className="zg-section-heading">Manage your store</h2>
      <div className="zg-onboarding-grid">
        <article className="zg-onboarding-card">
          <div>
            <div className="zg-onboarding-media" style={{ gap: "8px" }}>
              {PRODUCTS.slice(0, 3).map((item) => (
                <img
                  key={item.slug}
                  src={item.primaryImage}
                  alt={item.name}
                  style={{
                    width: "74px",
                    height: "92px",
                    objectFit: "cover",
                    borderRadius: "10px",
                    boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
                  }}
                />
              ))}
            </div>
            <div className="zg-onboarding-body" style={{ marginTop: "14px" }}>
              <h3 className="zg-onboarding-title">Manage catalog &amp; stock</h3>
              <p className="zg-onboarding-desc">
                Update pricing, UAE inventory levels, and product descriptions for all{" "}
                {PRODUCTS.length} Atelier essentials.
              </p>
            </div>
          </div>
          <div className="zg-onboarding-footer">
            <Link href="/admin/products" className="zg-btn zg-btn--secondary">
              View products
            </Link>
          </div>
        </article>

        <article className="zg-onboarding-card">
          <div>
            <div className="zg-onboarding-media">
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: "10px",
                  background: "#122147",
                  color: "#ffffff",
                  padding: "14px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <span style={{ fontSize: "11px", opacity: 0.75 }}>Atelier Theme</span>
                <span style={{ fontSize: "15px", fontWeight: 500, lineHeight: "20px" }}>
                  Moroccan Nila body care, designed for daily rituals.
                </span>
                <span style={{ fontSize: "11px", opacity: 0.8 }}>
                  /, /our-story, /shop, /product/*
                </span>
              </div>
            </div>
            <div className="zg-onboarding-body" style={{ marginTop: "14px" }}>
              <h3 className="zg-onboarding-title">Customize storefront</h3>
              <p className="zg-onboarding-desc">
                Preview live storefront pages, editorial story choreography, and collections
                navigation.
              </p>
            </div>
          </div>
          <div className="zg-onboarding-footer">
            <Link href="/admin/online-store" className="zg-btn zg-btn--secondary">
              Online Store
            </Link>
          </div>
        </article>

        <article className="zg-onboarding-card">
          <div>
            <div className="zg-onboarding-media" style={{ flexDirection: "column", gap: "8px" }}>
              <div style={{ display: "flex", gap: "8px" }}>
                <span
                  className="zg-badge zg-badge--neutral"
                  style={{
                    padding: "6px 12px",
                    fontSize: "12px",
                    background: "#fff",
                    boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
                  }}
                >
                  AED Currency
                </span>
                <span
                  className="zg-badge zg-badge--info"
                  style={{ padding: "6px 12px", fontSize: "12px" }}
                >
                  Apple Pay / Visa
                </span>
              </div>
              <span className="zg-badge zg-badge--success" style={{ padding: "5px 10px" }}>
                Free UAE delivery over AED 199
              </span>
            </div>
            <div className="zg-onboarding-body" style={{ marginTop: "14px" }}>
              <h3 className="zg-onboarding-title">Payments &amp; UAE shipping</h3>
              <p className="zg-onboarding-desc">
                AED 17 standard UAE courier fee with complimentary delivery on orders over AED 199.
              </p>
            </div>
          </div>
          <div className="zg-onboarding-footer">
            <Link href="/admin/settings" className="zg-btn zg-btn--secondary">
              Manage settings
            </Link>
          </div>
        </article>
      </div>

      <h2 className="zg-section-heading">Operations &amp; growth</h2>
      <div className="zg-onboarding-grid">
        <article className="zg-onboarding-card" style={{ minHeight: "190px" }}>
          <div className="zg-onboarding-body">
            <h3 className="zg-onboarding-title">Fulfill UAE orders</h3>
            <p className="zg-onboarding-desc">
              Review customer orders across Dubai, Abu Dhabi, and Sharjah, and mark packages as
              fulfilled.
            </p>
          </div>
          <div className="zg-onboarding-footer">
            <Link href="/admin/orders" className="zg-btn zg-btn--secondary">
              Open orders
            </Link>
          </div>
        </article>

        <article className="zg-onboarding-card" style={{ minHeight: "190px" }}>
          <div className="zg-onboarding-body">
            <h3 className="zg-onboarding-title">Discounts &amp; rituals</h3>
            <p className="zg-onboarding-desc">
              Manage GLOW15, FREESHIP199, and bundle promo codes for Atelier customers.
            </p>
          </div>
          <div className="zg-onboarding-footer">
            <Link href="/admin/discounts" className="zg-btn zg-btn--secondary">
              Manage discounts
            </Link>
          </div>
        </article>

        <article className="zg-onboarding-card" style={{ minHeight: "190px" }}>
          <div className="zg-onboarding-body">
            <h3 className="zg-onboarding-title">Analytics &amp; conversion</h3>
            <p className="zg-onboarding-desc">
              Track gross sales, top SKUs, and sessions across direct and social channels.
            </p>
          </div>
          <div className="zg-onboarding-footer">
            <Link href="/admin/analytics" className="zg-btn zg-btn--secondary">
              View analytics
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}
