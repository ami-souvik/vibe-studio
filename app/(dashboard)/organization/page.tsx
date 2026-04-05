"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/core";
import { Input, Label, Textarea } from "@/components/ui/core";
import {
  Building2,
  FileText,
  ShieldCheck,
  LayoutTemplate,
  Save,
  RotateCcw,
  Info,
} from "lucide-react";
import { toast } from "sonner";

export default function OrganizationPage() {
  const [loading, setLoading] = useState(false);

  // Mock initial state - In production, this will be fetched from the DB
  const [config, setConfig] = useState({
    agreementText:
      "This Agreement ('Agreement') is made and entered into as of the date signed below...",
    termsAndConditions:
      "Standard payment terms are 50% advance, 40% on material arrival, and 10% on completion...",
    designDocFormat: "ATELIER_STANDARD_V1",
    companyName: "Atelier Studio",
    companyAddress: "123 Design District, Mumbai, MH",
  });

  const handleSave = async () => {
    setLoading(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 800));
    setLoading(false);
    toast.success("Organization standards updated successfully");
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b-2 border-slate-900 pb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-slate-900 text-white rounded-none">
              <Building2 className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">
              Administrative Control
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter uppercase leading-none">
            Organization Standards
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="rounded-none border-2 border-slate-900 font-bold uppercase tracking-widest text-[10px] hover:bg-slate-50"
            onClick={() => window.location.reload()}
          >
            <RotateCcw className="w-3 h-3 mr-2" />
            Reset
          </Button>
          <Button
            className="rounded-none bg-slate-900 text-white font-bold uppercase tracking-widest text-[10px] px-8 hover:bg-slate-800"
            onClick={handleSave}
            disabled={loading}
          >
            <Save className="w-3 h-3 mr-2" />
            {loading ? "Publishing..." : "Update Baseline"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Nav-link Simulation/Internal Navigation */}
        <div className="lg:col-span-3 space-y-2">
          <nav className="flex flex-col gap-1">
            <button className="flex items-center gap-3 px-4 py-3 bg-slate-900 text-white text-[11px] font-bold uppercase tracking-widest text-left">
              <ShieldCheck className="w-4 h-4" />
              Legal & Compliance
            </button>
            <button className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:bg-slate-50 text-[11px] font-bold uppercase tracking-widest text-left transition-colors">
              <LayoutTemplate className="w-4 h-4" />
              Document Logic
            </button>
            <button className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:bg-slate-50 text-[11px] font-bold uppercase tracking-widest text-left transition-colors">
              <FileText className="w-4 h-4" />
              Templates
            </button>
          </nav>

          <div className="p-4 bg-blue-50 border-2 border-blue-100 mt-6 italic text-[10px] text-blue-600 leading-relaxed font-medium">
            <Info className="w-4 h-4 mb-2" />
            Changes made here will globally affect all new Quotations and Service Agreements
            generated from this point forward.
          </div>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-9 space-y-8">
          {/* Legal Section */}
          <Card className="rounded-none border-2 border-slate-900 shadow-none overflow-hidden">
            <CardHeader className="p-6 border-b-2 border-slate-900/10 bg-white">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-black uppercase tracking-tight text-slate-900">
                    Service Agreement Baseline
                  </CardTitle>
                </div>
                <div className="px-2 py-1 bg-slate-100 text-[9px] font-black uppercase tracking-widest text-slate-500 border border-slate-200">
                  LEGAL_STANDARD
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Primary Agreement Text
                </Label>
                <Textarea
                  className="min-h-[200px] font-serif text-sm leading-relaxed rounded-none border-slate-200 focus:border-slate-900 bg-slate-50/10 p-6"
                  value={config.agreementText}
                  onChange={(e) => setConfig({ ...config, agreementText: e.target.value })}
                  placeholder="Enter the master service agreement text here..."
                />
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Standard Terms & Conditions
                </Label>
                <Textarea
                  className="min-h-[150px] font-serif text-sm leading-relaxed rounded-none border-slate-200 focus:border-slate-900 bg-slate-50/10 p-6"
                  value={config.termsAndConditions}
                  onChange={(e) => setConfig({ ...config, termsAndConditions: e.target.value })}
                  placeholder="Enter standard payment and execution terms..."
                />
              </div>
            </CardContent>
          </Card>

          {/* Document Logic Section */}
          <Card className="rounded-none border-2 border-slate-900 shadow-none overflow-hidden">
            <CardHeader className="p-6 border-b-2 border-slate-900/10 bg-white">
              <CardTitle className="text-lg font-black uppercase tracking-tight text-slate-900">
                Design Document Logic
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    Active Export Format
                  </Label>
                  <Input
                    className="h-12 rounded-none border-slate-200 focus:border-slate-900 bg-slate-50/10 font-bold text-xs"
                    value={config.designDocFormat}
                    onChange={(e) => setConfig({ ...config, designDocFormat: e.target.value })}
                  />
                  <p className="text-[9px] text-slate-400 italic">
                    ID of the currently active design template engine.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    Corporate Entity Name
                  </Label>
                  <Input
                    className="h-12 rounded-none border-slate-200 focus:border-slate-900 bg-slate-50/10 font-bold text-xs"
                    value={config.companyName}
                    onChange={(e) => setConfig({ ...config, companyName: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Registered Business Address
                </Label>
                <Input
                  className="h-12 rounded-none border-slate-200 focus:border-slate-900 bg-slate-50/10 font-bold text-xs"
                  value={config.companyAddress}
                  onChange={(e) => setConfig({ ...config, companyAddress: e.target.value })}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
