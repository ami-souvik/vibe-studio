"use client";

import * as React from "react";
import {
  Settings,
  Bell,
  Palette,
  AppWindow,
  Database,
  Shield,
  Users,
  ChevronDown,
  Play,
  Check,
  User,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useTheme } from "next-themes";
import { ACCENT_COLORS } from "@/components/accent-provider";
import { signOut } from "next-auth/react";

const APPEARANCES = ["System", "Light", "Dark"];

export function SettingsDialog({ trigger }: { trigger: React.ReactNode }) {
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = React.useState("General");
  const [accentColor, setAccentColor] = React.useState(
    localStorage.getItem("ryv-accent-color") || "Ocean"
  );

  React.useEffect(() => {
    const root = document.documentElement;
    const color = ACCENT_COLORS.find((c) => c.label === accentColor);
    if (color) {
      root.style.setProperty("--primary", color.color);
      root.style.setProperty("--accent", color.accent);
      root.style.setProperty("--sidebar-primary", color.color);
      root.style.setProperty("--sidebar-accent", color.accent);
      localStorage.setItem("ryv-accent-color", accentColor);
    }
  }, [accentColor]);

  const tabs = [
    { id: "General", label: "General", icon: Settings },
    // { id: "Notifications", label: "Notifications", icon: Bell },
    // { id: "Personalization", label: "Personalization", icon: Palette },
    // { id: "Apps", label: "Apps", icon: AppWindow },
    // { id: "Data", label: "Data controls", icon: Database },
    // { id: "Security", label: "Security", icon: Shield },
    // { id: "Parental", label: "Parental controls", icon: Users },
    // { id: "Account", label: "Account", icon: User },
  ];

  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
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
                  <Icon
                    className={cn(
                      "h-4 w-4",
                      activeTab === tab.id ? "text-primary" : "text-muted-foreground"
                    )}
                  />
                  {tab.label}
                </button>
              );
            })}
          </aside>

          {/* Content */}
          <main className="flex-1 flex flex-col min-w-0 bg-background overflow-y-auto">
            <DialogHeader className="p-8 pb-4">
              <DialogTitle className="text-2xl font-bold tracking-tight text-foreground">
                {activeTab}
              </DialogTitle>
            </DialogHeader>

            <div className="p-8 pt-0 space-y-8">
              {activeTab === "General" ? (
                <div className="space-y-6">
                  {/* Settings List */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between py-4 border-b border-border/50 group px-2">
                      <span className="text-sm font-medium text-foreground/80">Appearance</span>
                      <p className="text-muted-foreground text-sm font-medium transition-colors hover:text-foreground capitalize">
                        Light
                      </p>
                    </div>

                    <div className="flex items-center justify-between py-4 border-b border-border/50 group px-2">
                      <span className="text-sm font-medium text-foreground/80">Accent color</span>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded-full bg-primary" />
                        <p className="text-muted-foreground text-sm font-medium transition-colors hover:text-foreground capitalize">
                          Ocean
                        </p>
                      </div>
                    </div>

                    <div
                      onClick={() => signOut()}
                      className="flex items-center justify-between py-4 px-2 group transition-all cursor-pointer"
                    >
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-red-400 group-hover:text-red-600 transition-colors">
                          Sign out
                        </span>
                        <p className="text-[11px] text-red-400/60 leading-relaxed font-medium group-hover:text-red-600/60 transition-colors">
                          Securely terminate your current session on this device.
                        </p>
                      </div>
                      <LogOut className="w-4 h-4 text-red-400 group-hover:text-red-600 transition-colors" />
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
  );
}
