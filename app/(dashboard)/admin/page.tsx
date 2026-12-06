"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import {
  Badge,
  Button,
  buttonClasses,
  Card,
  KpiCard,
  KpiGrid,
  SidekickBadgeIcon,
  StatusPill,
} from "@polaris-frame/ui";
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
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="inline-flex items-center gap-2.5">
          <StatusPill dot="green">Storefront live</StatusPill>
          <Link href="/" className={buttonClasses({ variant: "primary", size: "sm" })}>
            Open Atelier
          </Link>
        </div>
        <span className="text-xs text-[#616161]">Primary market: United Arab Emirates (AED)</span>
      </div>

      <section className="mx-auto max-w-[680px] py-4 text-center">
        <h1 className="m-0 mb-4 text-2xl font-semibold tracking-[-0.02em] text-[#101010] sm:text-[28px]">
          Welcome to Shopify
          <br />
          Let&apos;s manage <span className="text-[#616161]">Atelier</span>
        </h1>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white p-3.5 text-left shadow-[0_9px_10px_-8px_rgba(0,0,0,0.13),0_-2px_4px_rgba(255,255,255,0.5),0_2px_1px_-1px_rgba(0,0,0,0.05),0_0_0_1px_rgba(0,0,0,0.07)]"
        >
          <input
            type="text"
            className="w-full border-0 bg-transparent px-1 py-1.5 text-sm text-[#101010] placeholder:text-[#8a8a8a] outline-none"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Work with Sidekick"
            aria-label="Work with Sidekick"
          />
          <div className="mt-2 flex items-center justify-between pt-2">
            <SidekickBadgeIcon size={20} />
            <div className="inline-flex items-center gap-2">
              <Button
                variant="subtle"
                size="sm"
                onClick={() => {
                  const sample = "Summarize today's UAE orders";
                  setPrompt(sample);
                  answerPrompt(sample);
                }}
              >
                Recents
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Ask
              </Button>
            </div>
          </div>
        </form>

        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {QUICK_PROMPTS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => {
                setPrompt(chip);
                answerPrompt(chip);
              }}
              className="cursor-pointer rounded-full border border-black/10 bg-[#f7f7f7] px-3 py-1 text-xs font-medium text-[#303030] transition-colors hover:bg-[#ececec]"
            >
              {chip}
            </button>
          ))}
        </div>

        {reply ? (
          <div className="mt-3.5 rounded-[14px] border border-black/8 bg-[#f7f7f7] px-4 py-3 text-left text-[13px] text-[#101010]">
            {reply}
          </div>
        ) : null}
      </section>

      <KpiGrid columns={4}>
        <KpiCard
          label="Gross sales (30d)"
          value="AED 12,658"
          delta="+18.4% vs prior 30 days"
          deltaTone="positive"
        />
        <KpiCard label="Orders" value="126" delta="2 awaiting fulfillment" />
        <KpiCard label="Returning customers" value="34.2%" delta="Dubai & Abu Dhabi top regions" />
        <KpiCard label="Active SKUs" value={PRODUCTS.length} delta="173 total units in stock" />
      </KpiGrid>

      <div className="space-y-3">
        <h2 className="m-0 text-[15px] font-semibold text-[#101010]">Manage your store</h2>
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
          <Card className="flex flex-col justify-between gap-4 rounded-[20px]">
            <div>
              <div className="flex h-[136px] items-center justify-center gap-2 rounded-xl bg-[#f7f7f7] p-3">
                {PRODUCTS.slice(0, 3).map((item) => (
                  <img
                    key={item.slug}
                    src={item.primaryImage}
                    alt={item.name}
                    className="h-[92px] w-[74px] rounded-[10px] object-cover shadow-[0_4px_10px_rgba(0,0,0,0.08)]"
                  />
                ))}
              </div>
              <div className="mt-3.5 space-y-1">
                <h3 className="m-0 text-sm font-semibold text-[#101010]">
                  Manage catalog &amp; stock
                </h3>
                <p className="m-0 text-[12.5px] leading-[18px] text-[#616161]">
                  Update pricing, UAE inventory levels, and product descriptions for all{" "}
                  {PRODUCTS.length} Atelier essentials.
                </p>
              </div>
            </div>
            <div>
              <Link href="/admin/products" className={buttonClasses({ variant: "secondary" })}>
                View products
              </Link>
            </div>
          </Card>

          <Card className="flex flex-col justify-between gap-4 rounded-[20px]">
            <div>
              <div className="flex h-[136px] flex-col justify-between rounded-[10px] bg-[#122147] p-3.5 text-white">
                <span className="text-[11px] opacity-75">Atelier Theme</span>
                <span className="text-[15px] font-medium leading-5">
                  Moroccan Nila body care, designed for daily rituals.
                </span>
                <span className="text-[11px] opacity-80">/, /our-story, /shop, /product/*</span>
              </div>
              <div className="mt-3.5 space-y-1">
                <h3 className="m-0 text-sm font-semibold text-[#101010]">Customize storefront</h3>
                <p className="m-0 text-[12.5px] leading-[18px] text-[#616161]">
                  Preview live storefront pages, editorial story choreography, and collections
                  navigation.
                </p>
              </div>
            </div>
            <div>
              <Link href="/admin/online-store" className={buttonClasses({ variant: "secondary" })}>
                Online Store
              </Link>
            </div>
          </Card>

          <Card className="flex flex-col justify-between gap-4 rounded-[20px]">
            <div>
              <div className="flex h-[136px] flex-col items-center justify-center gap-2 rounded-xl bg-[#f7f7f7] p-3">
                <div className="flex gap-2">
                  <Badge
                    tone="neutral"
                    className="bg-white px-3 py-1.5 text-xs shadow-[0_2px_6px_rgba(0,0,0,0.08)]"
                  >
                    AED Currency
                  </Badge>
                  <Badge tone="info" className="px-3 py-1.5 text-xs">
                    Apple Pay / Visa
                  </Badge>
                </div>
                <Badge tone="success" className="px-2.5 py-1">
                  Free UAE delivery over AED 199
                </Badge>
              </div>
              <div className="mt-3.5 space-y-1">
                <h3 className="m-0 text-sm font-semibold text-[#101010]">
                  Payments &amp; UAE shipping
                </h3>
                <p className="m-0 text-[12.5px] leading-[18px] text-[#616161]">
                  AED 17 standard UAE courier fee with complimentary delivery on orders over AED
                  199.
                </p>
              </div>
            </div>
            <div>
              <Link href="/admin/settings" className={buttonClasses({ variant: "secondary" })}>
                Manage settings
              </Link>
            </div>
          </Card>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="m-0 text-[15px] font-semibold text-[#101010]">Operations &amp; growth</h2>
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
          <Card className="flex min-h-[168px] flex-col justify-between gap-4 rounded-[20px]">
            <div className="space-y-1">
              <h3 className="m-0 text-sm font-semibold text-[#101010]">Fulfill UAE orders</h3>
              <p className="m-0 text-[12.5px] leading-[18px] text-[#616161]">
                Review customer orders across Dubai, Abu Dhabi, and Sharjah, and mark packages as
                fulfilled.
              </p>
            </div>
            <div>
              <Link href="/admin/orders" className={buttonClasses({ variant: "secondary" })}>
                Open orders
              </Link>
            </div>
          </Card>

          <Card className="flex min-h-[168px] flex-col justify-between gap-4 rounded-[20px]">
            <div className="space-y-1">
              <h3 className="m-0 text-sm font-semibold text-[#101010]">Discounts &amp; rituals</h3>
              <p className="m-0 text-[12.5px] leading-[18px] text-[#616161]">
                Manage GLOW15, FREESHIP199, and bundle promo codes for Atelier customers.
              </p>
            </div>
            <div>
              <Link href="/admin/discounts" className={buttonClasses({ variant: "secondary" })}>
                Manage discounts
              </Link>
            </div>
          </Card>

          <Card className="flex min-h-[168px] flex-col justify-between gap-4 rounded-[20px]">
            <div className="space-y-1">
              <h3 className="m-0 text-sm font-semibold text-[#101010]">
                Analytics &amp; conversion
              </h3>
              <p className="m-0 text-[12.5px] leading-[18px] text-[#616161]">
                Track gross sales, top SKUs, and sessions across direct and social channels.
              </p>
            </div>
            <div>
              <Link href="/admin/analytics" className={buttonClasses({ variant: "secondary" })}>
                View analytics
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
