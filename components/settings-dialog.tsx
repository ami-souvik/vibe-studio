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
import { useTheme } from "next-themes"
import { ACCENT_COLORS } from "@/components/accent-provider"

const APPEARANCES = ["System", "Light", "Dark"]

export function SettingsDialog({ trigger }: { trigger: React.ReactNode }) {
    const { theme, setTheme } = useTheme()
    const [activeTab, setActiveTab] = React.useState("General")
    const [accentColor, setAccentColor] = React.useState("Ocean")
    const [isAccentMenuOpen, setIsAccentMenuOpen] = React.useState(false)
    const [isThemeMenuOpen, setIsThemeMenuOpen] = React.useState(false)

    // Load accent color from localStorage on mount
    React.useEffect(() => {
        const savedColor = localStorage.getItem("ryv-accent-color")
        if (savedColor && ACCENT_COLORS.some(c => c.label === savedColor)) {
            setAccentColor(savedColor)
        }
    }, [])

    React.useEffect(() => {
        const root = document.documentElement;
        const color = ACCENT_COLORS.find(c => c.label === accentColor);
        if (color) {
            root.style.setProperty('--primary', color.color);
            root.style.setProperty('--accent', color.accent);
            root.style.setProperty('--sidebar-primary', color.color);
            root.style.setProperty('--sidebar-accent', color.accent);
            localStorage.setItem("ryv-accent-color", accentColor)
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
            <DialogContent className="max-w-[800px] h-[480px] p-0 gap-0 border border-border bg-background text-foreground overflow-hidden">
                <div className="flex h-full overflow-hidden">
                    {/* Sidebar */}
                    <aside className="w-[200px] border-r border-border bg-card p-4 flex flex-col gap-1 overflow-y-auto">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={cn(
                                        "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all text-left",
                                        activeTab === tab.id
                                            ? "bg-primary/10 text-primary shadow-sm"
                                            : "text-muted-foreground hover:text-foreground hover:bg-muted"
                                    )}
                                >
                                    <Icon className={cn("h-4 w-4", activeTab === tab.id ? "text-primary" : "text-muted-foreground")} />
                                    {tab.label}
                                </button>
                            )
                        })}
                    </aside>

                    {/* Content */}
                    <main className="flex-1 flex flex-col min-w-0 bg-background overflow-y-auto">
                        <DialogHeader className="p-8 pb-4">
                            <DialogTitle className="text-2xl font-bold tracking-tight text-foreground">{activeTab}</DialogTitle>
                        </DialogHeader>

                        <div className="p-8 pt-0 space-y-8">
                            {activeTab === "General" ? (
                                <div className="space-y-6">
                                    {/* Settings List */}
                                    <div className="space-y-1">
                                        <div className="flex items-center justify-between py-4 border-b border-border/50 group px-2 rounded-lg relative">
                                            <span className="text-sm font-medium text-foreground/80">Appearance</span>
                                            <div className="relative">
                                                <button
                                                    onClick={() => setIsThemeMenuOpen(!isThemeMenuOpen)}
                                                    className="flex items-center gap-2 text-muted-foreground text-sm font-medium transition-colors hover:text-foreground capitalize"
                                                >
                                                    {theme || "System"} <ChevronDown className="w-4 h-4 text-muted-foreground/30" />
                                                </button>

                                                {isThemeMenuOpen && (
                                                    <div className="absolute right-0 top-full mt-2 w-48 bg-popover border border-border rounded-xl shadow-2xl z-50 py-1 animate-in fade-in duration-200">
                                                        {APPEARANCES.map((a) => (
                                                            <button
                                                                key={a}
                                                                onClick={() => {
                                                                    setTheme(a.toLowerCase());
                                                                    setIsThemeMenuOpen(false);
                                                                }}
                                                                className="w-full flex items-center justify-between px-4 py-2 text-sm hover:bg-muted text-muted-foreground hover:text-foreground"
                                                            >
                                                                {a}
                                                                {theme === a.toLowerCase() && <Check className="w-4 h-4 text-primary" />}
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between py-4 border-b border-border/50 group px-2 rounded-lg relative">
                                            <span className="text-sm font-medium text-foreground/80">Accent color</span>
                                            <div className="relative">
                                                <button
                                                    onClick={() => setIsAccentMenuOpen(!isAccentMenuOpen)}
                                                    className="flex items-center gap-2 text-muted-foreground text-sm font-medium transition-colors hover:text-foreground"
                                                >
                                                    <div className={cn("w-3 h-3 rounded-full")} style={{ backgroundColor: ACCENT_COLORS.find(c => c.label === accentColor)?.color }} />
                                                    {accentColor} <ChevronDown className="w-4 h-4 text-muted-foreground/30" />
                                                </button>

                                                {isAccentMenuOpen && (
                                                    <div className="absolute right-0 top-full mt-2 w-48 bg-popover border border-border rounded-xl shadow-2xl z-50 py-1 animate-in fade-in duration-200 lg:w-[200px]">
                                                        {ACCENT_COLORS.map((c) => (
                                                            <button
                                                                key={c.label}
                                                                onClick={() => {
                                                                    setAccentColor(c.label);
                                                                    setIsAccentMenuOpen(false);
                                                                }}
                                                                className="w-full flex items-center justify-between px-4 py-2 text-sm hover:bg-muted text-muted-foreground hover:text-foreground"
                                                            >
                                                                <div className="flex items-center gap-3">
                                                                    <div className="w-4 h-4 rounded-full border border-border/10" style={{ backgroundColor: c.color }} />
                                                                    {c.label}
                                                                </div>
                                                                {accentColor === c.label && <Check className="w-4 h-4 text-primary" />}
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between py-4 border-b border-border/50 group px-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                                            <span className="text-sm font-medium text-foreground/80">Language</span>
                                            <div className="flex items-center gap-2 text-muted-foreground text-sm font-medium transition-colors group-hover:text-foreground">
                                                Auto-detect <ChevronDown className="w-4 h-4 text-muted-foreground/30" />
                                            </div>
                                        </div>

                                        <div className="space-y-1 py-4 border-b border-border/50 px-2 rounded-lg group hover:bg-muted/50 transition-colors cursor-pointer">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-medium text-foreground/80">Spoken language</span>
                                                <div className="flex items-center gap-2 text-muted-foreground text-sm font-medium transition-colors group-hover:text-foreground">
                                                    Auto-detect <ChevronDown className="w-4 h-4 text-muted-foreground/30" />
                                                </div>
                                            </div>
                                            <p className="text-[11px] text-muted-foreground/40 leading-relaxed max-w-[300px]">
                                                For best results, select the language you mainly speak. If it's not listed, it may still be supported via auto-detection.
                                            </p>
                                        </div>

                                        <div className="flex items-center justify-between py-6 group px-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                                            <span className="text-sm font-medium text-foreground/80">Voice</span>
                                            <div className="flex items-center gap-3">
                                                <button className="flex items-center gap-2 bg-muted px-3 py-1.5 rounded-full hover:bg-accent hover:text-accent-foreground transition-all border border-border">
                                                    <Play className="w-3 h-3 fill-current" />
                                                    <span className="text-[11px] font-black uppercase tracking-widest">Play</span>
                                                </button>
                                                <div className="flex items-center gap-2 text-muted-foreground text-sm font-medium transition-colors group-hover:text-foreground">
                                                    Maple <ChevronDown className="w-4 h-4 text-muted-foreground/30" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="h-[400px] flex items-center justify-center text-muted-foreground/20 font-medium italic">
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
