"use client"

import * as React from "react"
import {
    Settings,
    Bell,
    Palette,
    AppWindow,
    Database,
    Shield,
    Users,
    User as UserIcon,
    ShieldCheck,
    ChevronDown,
    Play,
    Plus,
    X,
    Check
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

const ACCENT_COLORS = [
    { name: "Default", color: "oklch(0 0 0)", accent: "oklch(0.51 0.23 277)" },
    { name: "Green", color: "oklch(0.65 0.2 160)", accent: "oklch(0.65 0.2 160)" },
    { name: "Blue", color: "oklch(0.55 0.24 262)", accent: "oklch(0.55 0.24 262)" },
    { name: "Red", color: "oklch(0.6 0.24 25)", accent: "oklch(0.6 0.24 25)" },
    { name: "Orange", color: "oklch(0.7 0.22 50)", accent: "oklch(0.7 0.22 50)" },
    { name: "Purple", color: "oklch(0.51 0.23 277)", accent: "oklch(0.51 0.23 277)" },
]

export function SettingsDialog({ trigger }: { trigger: React.ReactNode }) {
    const [activeTab, setActiveTab] = React.useState("General")
    const [accentColor, setAccentColor] = React.useState("Default")
    const [isMenuOpen, setIsMenuOpen] = React.useState(false)

    React.useEffect(() => {
        const root = document.documentElement;
        const color = ACCENT_COLORS.find(c => c.name === accentColor);
        if (color) {
            root.style.setProperty('--primary', color.color);
            root.style.setProperty('--accent', color.accent);
            root.style.setProperty('--sidebar-primary', color.color);
            root.style.setProperty('--sidebar-accent', color.accent);
        }
    }, [accentColor]);

    const tabs = [
        { id: "General", label: "General", icon: Settings },
        { id: "Notifications", label: "Notifications", icon: Bell },
        { id: "Personalization", label: "Personalization", icon: Palette },
        { id: "Apps", label: "Apps", icon: AppWindow },
        { id: "Data", label: "Data controls", icon: Database },
        { id: "Security", label: "Security", icon: Shield },
        { id: "Parental", label: "Parental controls", icon: Users },
        { id: "Account", label: "Account", icon: UserIcon },
    ]

    return (
        <Dialog>
            <DialogTrigger asChild>
                {trigger}
            </DialogTrigger>
            <DialogContent className="max-w-[800px] h-[600px] p-0 gap-0 border-none bg-[#1A1A1A] text-white">
                <div className="flex h-full overflow-hidden">
                    {/* Sidebar */}
                    <aside className="w-[200px] border-r border-white/5 bg-[#121212] p-4 flex flex-col gap-1 overflow-y-auto">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={cn(
                                        "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all text-left",
                                        activeTab === tab.id
                                            ? "bg-white/10 text-white shadow-[0_0_20px_rgba(255,255,255,0.05)]"
                                            : "text-white/40 hover:text-white/60 hover:bg-white/5"
                                    )}
                                >
                                    <Icon className={cn("h-4 w-4", activeTab === tab.id ? "text-white" : "text-white/40")} />
                                    {tab.label}
                                </button>
                            )
                        })}
                    </aside>

                    {/* Content */}
                    <main className="flex-1 flex flex-col min-w-0 bg-[#1A1A1A] overflow-y-auto">
                        <DialogHeader className="p-8 pb-4">
                            <DialogTitle className="text-2xl font-bold tracking-tight text-white">{activeTab}</DialogTitle>
                        </DialogHeader>

                        <div className="p-8 pt-0 space-y-8">
                            {activeTab === "General" ? (
                                <div className="space-y-6">
                                    {/* Security Card */}
                                    <div className="relative p-6 rounded-2xl bg-[#0D0D0D] border border-white/5 overflow-hidden group">
                                        <div className="absolute top-0 right-0 p-4">
                                            <X className="w-4 h-4 text-white/20 cursor-pointer hover:text-white/40" />
                                        </div>
                                        <div className="space-y-4">
                                            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10">
                                                <ShieldCheck className="w-6 h-6 text-white" />
                                            </div>
                                            <div className="space-y-2">
                                                <h3 className="font-bold text-lg text-white">Secure your account</h3>
                                                <p className="text-white/40 text-sm leading-relaxed">
                                                    Add multi-factor authentication (MFA), like a passkey or text message,
                                                    to help protect your account when logging in.
                                                </p>
                                            </div>
                                            <Button className="bg-white text-black hover:bg-white/90 rounded-full py-5 px-6 font-bold shadow-xl shadow-white/5">
                                                Set up MFA
                                            </Button>
                                        </div>
                                    </div>

                                    {/* Settings List */}
                                    <div className="space-y-1">
                                        <div className="flex items-center justify-between py-4 border-b border-white/5 group transition-colors hover:bg-white/5 px-2 rounded-lg">
                                            <span className="text-sm font-medium text-white/80">Appearance</span>
                                            <div className="flex items-center gap-2 text-white/40 text-sm font-medium transition-colors group-hover:text-white">
                                                System <ChevronDown className="w-4 h-4" />
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between py-4 border-b border-white/5 group px-2 rounded-lg relative">
                                            <span className="text-sm font-medium text-white/80">Accent color</span>
                                            <div className="relative">
                                                <button
                                                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                                                    className="flex items-center gap-2 text-white/40 text-sm font-medium transition-colors hover:text-white"
                                                >
                                                    <div className={cn("w-3 h-3 rounded-full")} style={{ backgroundColor: ACCENT_COLORS.find(c => c.name === accentColor)?.color }} />
                                                    {accentColor} <ChevronDown className="w-4 h-4 text-white/20" />
                                                </button>

                                                {isMenuOpen && (
                                                    <div className="absolute right-0 top-full mt-2 w-48 bg-[#2A2A2A] border border-white/10 rounded-xl shadow-2xl z-50 py-1 animate-in fade-in duration-200 lg:w-[200px]">
                                                        {ACCENT_COLORS.map((c) => (
                                                            <button
                                                                key={c.name}
                                                                onClick={() => {
                                                                    setAccentColor(c.name);
                                                                    setIsMenuOpen(false);
                                                                }}
                                                                className="w-full flex items-center justify-between px-4 py-2 text-sm hover:bg-white/5 text-white/60 hover:text-white"
                                                            >
                                                                <div className="flex items-center gap-3">
                                                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: c.color }} />
                                                                    {c.name}
                                                                </div>
                                                                {accentColor === c.name && <Check className="w-4 h-4 text-white" />}
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between py-4 border-b border-white/5 group px-2 rounded-lg hover:bg-white/5 transition-colors cursor-pointer">
                                            <span className="text-sm font-medium text-white/80">Language</span>
                                            <div className="flex items-center gap-2 text-white/40 text-sm font-medium transition-colors group-hover:text-white">
                                                Auto-detect <ChevronDown className="w-4 h-4" />
                                            </div>
                                        </div>

                                        <div className="space-y-1 py-4 border-b border-white/5 px-2 rounded-lg group hover:bg-white/5 transition-colors cursor-pointer">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-medium text-white/80">Spoken language</span>
                                                <div className="flex items-center gap-2 text-white/40 text-sm font-medium transition-colors group-hover:text-white">
                                                    Auto-detect <ChevronDown className="w-4 h-4" />
                                                </div>
                                            </div>
                                            <p className="text-[11px] text-white/20 leading-relaxed max-w-[300px]">
                                                For best results, select the language you mainly speak. If it's not listed, it may still be supported via auto-detection.
                                            </p>
                                        </div>

                                        <div className="flex items-center justify-between py-6 group px-2 rounded-lg hover:bg-white/5 transition-colors cursor-pointer">
                                            <span className="text-sm font-medium text-white/80">Voice</span>
                                            <div className="flex items-center gap-3">
                                                <button className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-full hover:bg-white/10 transition-all shadow-inner border border-white/5">
                                                    <Play className="w-3 h-3 fill-white" />
                                                    <span className="text-[11px] font-black uppercase tracking-widest text-white/80">Play</span>
                                                </button>
                                                <div className="flex items-center gap-2 text-white/40 text-sm font-medium transition-colors group-hover:text-white">
                                                    Maple <ChevronDown className="w-4 h-4" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="h-[400px] flex items-center justify-center text-white/20 font-medium italic">
                                    Tab {activeTab} is under maintenance.
                                </div>
                            )}
                        </div>
                    </main>
                </div>
            </DialogContent>
        </Dialog>
    )
}
