"use client";

import { useEffect, useState } from "react";
import { Button, PageLayout } from "shared";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/core";
import { Input, Label, Textarea } from "@/components/ui/core";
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
  accentColor: "#7C6AF7",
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

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-black">
        <Loader2 className="w-6 h-6 animate-spin text-[#5C6080]" />
      </div>
    );
  }

  return (
    <PageLayout
      title="Organization Settings"
      description="Company info, legal templates, and payment milestones — injected into every quotation."
      actions={
        <Button onClick={handleSave} disabled={saving} className="rounded-full px-6">
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar nav */}
        <nav className="lg:col-span-1 flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider text-left whitespace-nowrap transition-colors ${
                activeSection === item.id
                  ? "bg-[#212436] text-[#F0F2FA]"
                  : "text-[#5C6080] hover:text-[#9498B8] hover:bg-[#1A1D2B]"
              }`}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {item.label}
            </button>
          ))}
        </nav>

        {/* Content */}
        <div className="lg:col-span-3 space-y-6">
          {activeSection === "branding" && (
            <Card>
              <CardHeader>
                <CardTitle>Brand Color</CardTitle>
                <CardDescription>
                  Your accent color appears on buttons, active nav indicators, and focus rings
                  throughout the app. Changes apply instantly after saving.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-6">
                  {/* Color swatch + native picker */}
                  <div className="relative">
                    <div
                      className="w-16 h-16 rounded-2xl border border-[#2A2D3E] shadow-inner cursor-pointer"
                      style={{ background: config.accentColor }}
                    />
                    <input
                      type="color"
                      value={config.accentColor}
                      onChange={(e) => {
                        setConfig({ ...config, accentColor: e.target.value });
                        setAccentColor(e.target.value);
                      }}
                      className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                      title="Pick brand color"
                    />
                  </div>

                  <div className="space-y-1">
                    <p className="text-sm font-bold text-[#F0F2FA]">
                      {config.accentColor.toUpperCase()}
                    </p>
                    <p className="text-xs text-[#5C6080]">
                      Click the swatch to open the color picker
                    </p>
                  </div>
                </div>

                {/* Preset swatches */}
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#5C6080]">
                    Presets
                  </p>
                  <div className="flex flex-wrap gap-3">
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
                        title={label}
                        onClick={() => {
                          setConfig({ ...config, accentColor: hex });
                          setAccentColor(hex);
                        }}
                        className="w-8 h-8 rounded-xl border-2 transition-all hover:scale-110"
                        style={{
                          background: hex,
                          borderColor: config.accentColor === hex ? "#fff" : "transparent",
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Live preview */}
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#5C6080]">
                    Preview
                  </p>
                  <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl bg-[#1A1D2B] border border-[#2A2D3E]">
                    <button
                      className="px-4 py-2 rounded-xl text-sm font-semibold text-white"
                      style={{ background: config.accentColor }}
                    >
                      Primary Button
                    </button>
                    <div
                      className="w-1 h-6 rounded-full"
                      style={{ background: config.accentColor }}
                    />
                    <span className="text-sm" style={{ color: config.accentColor }}>
                      Active link
                    </span>
                    <div
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium text-[#F0F2FA]"
                      style={{ borderColor: config.accentColor }}
                    >
                      Focused input
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeSection === "company" && (
            <Card>
              <CardHeader>
                <CardTitle>Company Information</CardTitle>
                <CardDescription>
                  Appears in quotation headers, invoices, and client documents.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Company Name *</Label>
                    <Input
                      placeholder="e.g. Atelier Studio"
                      value={config.companyName}
                      onChange={(e) => setConfig({ ...config, companyName: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Tagline</Label>
                    <Input
                      placeholder="e.g. Spaces that Reflect Your Vibe"
                      value={config.companyTagline}
                      onChange={(e) => setConfig({ ...config, companyTagline: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Registered Address</Label>
                  <Input
                    placeholder="123 Design District, Mumbai, MH 400001"
                    value={config.companyAddress}
                    onChange={(e) => setConfig({ ...config, companyAddress: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Phone</Label>
                    <Input
                      placeholder="+91 98xxx xxxxx"
                      value={config.companyPhone}
                      onChange={(e) => setConfig({ ...config, companyPhone: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input
                      type="email"
                      placeholder="hello@yourstudio.com"
                      value={config.companyEmail}
                      onChange={(e) => setConfig({ ...config, companyEmail: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Logo URL</Label>
                  <Input
                    placeholder="https://cdn.yourstudio.com/logo.png"
                    value={config.companyLogoUrl}
                    onChange={(e) => setConfig({ ...config, companyLogoUrl: e.target.value })}
                  />
                  <p className="text-xs text-[#5C6080]">
                    Public URL to your logo image. Used in PDF quotation headers.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {activeSection === "legal" && (
            <Card>
              <CardHeader>
                <CardTitle>Legal & Terms</CardTitle>
                <CardDescription>
                  Auto-injected into the footer of every quotation and service agreement.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label>Standard Terms & Conditions</Label>
                  <Textarea
                    className="min-h-[160px] text-sm"
                    placeholder="Payment terms, cancellation policy, scope of work..."
                    value={config.termsConditions}
                    onChange={(e) => setConfig({ ...config, termsConditions: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Service Agreement Template</Label>
                  <Textarea
                    className="min-h-[200px] text-sm"
                    placeholder="This Agreement is made and entered into as of..."
                    value={config.agreementText}
                    onChange={(e) => setConfig({ ...config, agreementText: e.target.value })}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {activeSection === "payments" && (
            <Card>
              <CardHeader>
                <CardTitle>Payment Milestones</CardTitle>
                <CardDescription>
                  Define your standard payment schedule. These become the selectable options when
                  recording a payment against any project.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  {config.paymentMilestones.map((m, i) => (
                    <div key={i} className="flex items-center gap-3">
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
                      <div className="relative w-24 shrink-0">
                        <Input
                          type="number"
                          min={0}
                          max={100}
                          className="pr-8"
                          value={m.percentage}
                          onChange={(e) => {
                            const updated = [...config.paymentMilestones];
                            updated[i] = { ...m, percentage: Number(e.target.value) };
                            setConfig({ ...config, paymentMilestones: updated });
                          }}
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#5C6080] pointer-events-none">
                          %
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-[#5C6080] hover:text-red-400 shrink-0"
                        onClick={() => {
                          const updated = config.paymentMilestones.filter((_, j) => j !== i);
                          setConfig({ ...config, paymentMilestones: updated });
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#2A2D3E]">
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full"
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
                    <Plus className="w-4 h-4 mr-1.5" /> Add Milestone
                  </Button>

                  <span
                    className={`text-sm font-bold ${totalMilestonePct === 100 ? "text-emerald-400" : "text-yellow-400"}`}
                  >
                    Total: {totalMilestonePct}%{totalMilestonePct !== 100 && " ⚠ should equal 100%"}
                  </span>
                </div>
              </CardContent>
            </Card>
          )}

          {activeSection === "documents" && (
            <Card>
              <CardHeader>
                <CardTitle>Document Configuration</CardTitle>
                <CardDescription>
                  Custom header and footer text printed on all generated PDFs.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label>PDF Header Text</Label>
                  <Input
                    placeholder="e.g. Confidential — prepared exclusively for the client"
                    value={config.headerText}
                    onChange={(e) => setConfig({ ...config, headerText: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>PDF Footer Text</Label>
                  <Textarea
                    className="min-h-[100px] text-sm"
                    placeholder="e.g. This quotation is valid for 30 days from the date of issue."
                    value={config.footerText}
                    onChange={(e) => setConfig({ ...config, footerText: e.target.value })}
                  />
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </PageLayout>
  );
}
