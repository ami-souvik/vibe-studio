"use client";

import { useEffect, useState } from "react";
import { Badge, Button, Card, Field, Input, PageHeader, Textarea } from "@polaris-frame/ui";
import {
  Building2,
  FileText,
  ShieldCheck,
  CreditCard,
  Save,
  Loader2,
  Plus,
  Trash2,
  Palette,
} from "lucide-react";
import { toast } from "sonner";
import { useAccent } from "@/components/accent-provider";
import { PageSkeleton } from "@/components/ui/skeleton";

interface PaymentMilestone {
  label: string;
  percentage: number;
}

interface OrgConfig {
  accentColor: string;
  companyName: string;
  companyTagline: string;
  companyAddress: string;
  companyPhone: string;
  companyEmail: string;
  companyLogoUrl: string;
  headerText: string;
  footerText: string;
  termsConditions: string;
  agreementText: string;
  paymentMilestones: PaymentMilestone[];
}

const DEFAULT_CONFIG: OrgConfig = {
  accentColor: "#F05722",
  companyName: "",
  companyTagline: "",
  companyAddress: "",
  companyPhone: "",
  companyEmail: "",
  companyLogoUrl: "",
  headerText: "",
  footerText: "",
  termsConditions: "",
  agreementText: "",
  paymentMilestones: [
    { label: "Booking", percentage: 10 },
    { label: "Design Sign-off", percentage: 30 },
    { label: "Material Arrival", percentage: 40 },
    { label: "Completion", percentage: 20 },
  ],
};

type Section = "branding" | "company" | "legal" | "payments" | "documents";

export default function OrganizationPage() {
  const [config, setConfig] = useState<OrgConfig>(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState<Section>("branding");
  const { setAccentColor } = useAccent();

  useEffect(() => {
    fetch("/api/organization")
      .then((r) => r.json())
      .then((data) => setConfig({ ...DEFAULT_CONFIG, ...data }))
      .catch(() => toast.error("Failed to load organization settings"))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/organization", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      if (res.ok) {
        setAccentColor(config.accentColor);
        toast.success("Organization settings saved");
      } else {
        const err = await res.json();
        toast.error(err?.error?.[0]?.message || "Failed to save");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setSaving(false);
    }
  };

  const totalMilestonePct = config.paymentMilestones.reduce((s, m) => s + m.percentage, 0);

  const navItems: { id: Section; label: string; icon: React.ElementType }[] = [
    { id: "branding", label: "Branding", icon: Palette },
    { id: "company", label: "Company Info", icon: Building2 },
    { id: "legal", label: "Legal & Terms", icon: ShieldCheck },
    { id: "payments", label: "Payment Milestones", icon: CreditCard },
    { id: "documents", label: "Document Config", icon: FileText },
  ];

  if (loading) return <PageSkeleton cards={3} />;

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <PageHeader
        title="Organization Settings"
        subtitle="Company info, legal templates, and payment milestones — injected into every quotation."
        actions={
          <Button variant="primary" onClick={handleSave} loading={saving}>
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-4">
        {/* Sidebar nav */}
        <nav className="flex flex-row gap-1 overflow-x-auto pb-2 lg:col-span-1 lg:flex-col lg:overflow-visible lg:pb-0">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveSection(item.id)}
              className={`flex cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-left text-[13px] font-medium transition-colors ${
                activeSection === item.id
                  ? "bg-[#f2f2f2] font-semibold text-[#101010]"
                  : "text-[#616161] hover:bg-[#f7f7f7] hover:text-[#101010]"
              }`}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
            </button>
          ))}
        </nav>

        {/* Content */}
        <div className="space-y-4 lg:col-span-3">
          {activeSection === "branding" && (
            <Card
              title="Brand Color"
              subtitle="Your accent color appears on buttons, active nav indicators, and focus rings throughout the app."
            >
              <div className="space-y-5">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div
                      className="h-14 w-14 cursor-pointer rounded-xl border border-black/15 shadow-inner"
                      style={{ background: config.accentColor }}
                    />
                    <input
                      type="color"
                      value={config.accentColor}
                      onChange={(e) => {
                        setConfig({ ...config, accentColor: e.target.value });
                        setAccentColor(e.target.value);
                      }}
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                      title="Pick brand color"
                    />
                  </div>

                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-[#101010]">
                      {config.accentColor.toUpperCase()}
                    </p>
                    <p className="text-xs text-[#616161]">
                      Click the swatch to open the color picker
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.04em] text-[#616161]">
                    Presets
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {[
                      { label: "Atelier Purple", hex: "#7C6AF7" },
                      { label: "Ocean Blue", hex: "#3B82F6" },
                      { label: "Forest Green", hex: "#10B981" },
                      { label: "Rose", hex: "#F43F5E" },
                      { label: "Amber", hex: "#F59E0B" },
                      { label: "Slate", hex: "#64748B" },
                    ].map(({ label, hex }) => (
                      <button
                        key={hex}
                        type="button"
                        title={label}
                        onClick={() => {
                          setConfig({ ...config, accentColor: hex });
                          setAccentColor(hex);
                        }}
                        className="h-8 w-8 cursor-pointer rounded-lg border-2 transition-transform hover:scale-110"
                        style={{
                          background: hex,
                          borderColor: config.accentColor === hex ? "#101010" : "transparent",
                        }}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.04em] text-[#616161]">
                    Preview
                  </p>
                  <div className="flex flex-wrap items-center gap-3 rounded-xl border border-black/8 bg-[#f7f7f7] p-4">
                    <button
                      type="button"
                      className="rounded-lg px-3.5 py-2 text-xs font-semibold text-white"
                      style={{ background: config.accentColor }}
                    >
                      Primary Button
                    </button>
                    <div
                      className="h-6 w-1 rounded-full"
                      style={{ background: config.accentColor }}
                    />
                    <span className="text-xs font-medium" style={{ color: config.accentColor }}>
                      Active link
                    </span>
                    <div
                      className="flex items-center gap-2 rounded-lg border bg-white px-3 py-1.5 text-xs font-medium text-[#101010]"
                      style={{ borderColor: config.accentColor }}
                    >
                      Focused input
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {activeSection === "company" && (
            <Card
              title="Company Information"
              subtitle="Appears in quotation headers, invoices, and client documents."
            >
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Field label="Company Name" required>
                    <Input
                      placeholder="e.g. Atelier Studio"
                      value={config.companyName}
                      onChange={(e) => setConfig({ ...config, companyName: e.target.value })}
                    />
                  </Field>
                  <Field label="Tagline">
                    <Input
                      placeholder="e.g. Spaces that Reflect Your Vibe"
                      value={config.companyTagline}
                      onChange={(e) => setConfig({ ...config, companyTagline: e.target.value })}
                    />
                  </Field>
                </div>
                <Field label="Registered Address">
                  <Input
                    placeholder="123 Design District, Mumbai, MH 400001"
                    value={config.companyAddress}
                    onChange={(e) => setConfig({ ...config, companyAddress: e.target.value })}
                  />
                </Field>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Field label="Phone">
                    <Input
                      placeholder="+91 98xxx xxxxx"
                      value={config.companyPhone}
                      onChange={(e) => setConfig({ ...config, companyPhone: e.target.value })}
                    />
                  </Field>
                  <Field label="Email">
                    <Input
                      type="email"
                      placeholder="hello@yourstudio.com"
                      value={config.companyEmail}
                      onChange={(e) => setConfig({ ...config, companyEmail: e.target.value })}
                    />
                  </Field>
                </div>
                <Field
                  label="Logo URL"
                  hint="Public URL to your logo image. Used in PDF quotation headers."
                >
                  <Input
                    placeholder="https://cdn.yourstudio.com/logo.png"
                    value={config.companyLogoUrl}
                    onChange={(e) => setConfig({ ...config, companyLogoUrl: e.target.value })}
                  />
                </Field>
              </div>
            </Card>
          )}

          {activeSection === "legal" && (
            <Card
              title="Legal & Terms"
              subtitle="Auto-injected into the footer of every quotation and service agreement."
            >
              <div className="space-y-4">
                <Field label="Standard Terms & Conditions">
                  <Textarea
                    className="min-h-[160px]"
                    placeholder="Payment terms, cancellation policy, scope of work..."
                    value={config.termsConditions}
                    onChange={(e) => setConfig({ ...config, termsConditions: e.target.value })}
                  />
                </Field>
                <Field label="Service Agreement Template">
                  <Textarea
                    className="min-h-[200px]"
                    placeholder="This Agreement is made and entered into as of..."
                    value={config.agreementText}
                    onChange={(e) => setConfig({ ...config, agreementText: e.target.value })}
                  />
                </Field>
              </div>
            </Card>
          )}

          {activeSection === "payments" && (
            <Card
              title="Payment Milestones"
              subtitle="Define your standard payment schedule. These become the selectable options when recording a payment against any project."
            >
              <div className="space-y-4">
                <div className="space-y-2.5">
                  {config.paymentMilestones.map((m, i) => (
                    <div key={i} className="flex items-center gap-2.5">
                      <Input
                        placeholder="Label (e.g. Booking)"
                        className="flex-1"
                        value={m.label}
                        onChange={(e) => {
                          const updated = [...config.paymentMilestones];
                          updated[i] = { ...m, label: e.target.value };
                          setConfig({ ...config, paymentMilestones: updated });
                        }}
                      />
                      <div className="w-28 shrink-0">
                        <Input
                          type="number"
                          min={0}
                          max={100}
                          suffix="%"
                          value={m.percentage}
                          onChange={(e) => {
                            const updated = [...config.paymentMilestones];
                            updated[i] = { ...m, percentage: Number(e.target.value) };
                            setConfig({ ...config, paymentMilestones: updated });
                          }}
                        />
                      </div>
                      <Button
                        variant="danger-soft"
                        size="sm"
                        aria-label={`Remove milestone ${m.label || i + 1}`}
                        onClick={() => {
                          const updated = config.paymentMilestones.filter((_, j) => j !== i);
                          setConfig({ ...config, paymentMilestones: updated });
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t border-black/8 pt-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    pill
                    onClick={() =>
                      setConfig({
                        ...config,
                        paymentMilestones: [
                          ...config.paymentMilestones,
                          { label: "", percentage: 0 },
                        ],
                      })
                    }
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Milestone
                  </Button>

                  <Badge tone={totalMilestonePct === 100 ? "success" : "warning"}>
                    Total: {totalMilestonePct}%{totalMilestonePct !== 100 && " — should equal 100%"}
                  </Badge>
                </div>
              </div>
            </Card>
          )}

          {activeSection === "documents" && (
            <Card
              title="Document Configuration"
              subtitle="Custom header and footer text printed on all generated PDFs."
            >
              <div className="space-y-4">
                <Field label="PDF Header Text">
                  <Input
                    placeholder="e.g. Confidential — prepared exclusively for the client"
                    value={config.headerText}
                    onChange={(e) => setConfig({ ...config, headerText: e.target.value })}
                  />
                </Field>
                <Field label="PDF Footer Text">
                  <Textarea
                    className="min-h-[100px]"
                    placeholder="e.g. This quotation is valid for 30 days from the date of issue."
                    value={config.footerText}
                    onChange={(e) => setConfig({ ...config, footerText: e.target.value })}
                  />
                </Field>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
