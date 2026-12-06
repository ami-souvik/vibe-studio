"use client";

import * as React from "react";
import { Settings, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@polaris-frame/ui";
import { signOut } from "@/lib/auth/auth-client";

export function SettingsDialog({ trigger }: { trigger: React.ReactNode }) {
  const [activeTab, setActiveTab] = React.useState("General");

  const tabs = [{ id: "General", label: "General", icon: Settings }];

  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="h-[480px] max-w-[800px] gap-0 overflow-hidden p-0">
        <div className="flex h-full overflow-hidden">
          <aside className="flex w-[200px] flex-col gap-1 overflow-y-auto border-r border-black/8 bg-[#f7f7f7] p-4">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-lg border-0 px-3 py-2 text-left text-sm font-medium transition-colors",
                    activeTab === tab.id
                      ? "bg-[#efefef] text-[#101010]"
                      : "bg-transparent text-[#616161] hover:bg-[#f2f2f2] hover:text-[#101010]"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </aside>

          <main className="flex min-w-0 flex-1 flex-col overflow-y-auto bg-white">
            <DialogHeader className="p-6 pb-3">
              <DialogTitle className="text-lg font-semibold text-[#101010]">
                {activeTab}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-6 p-6 pt-0">
              {activeTab === "General" ? (
                <div className="space-y-1">
                  <div className="flex items-center justify-between border-b border-black/8 px-2 py-4">
                    <span className="text-sm font-medium text-[#101010]">Appearance</span>
                    <p className="m-0 text-sm text-[#616161]">Polaris Light</p>
                  </div>

                  <div className="flex items-center justify-between border-b border-black/8 px-2 py-4">
                    <span className="text-sm font-medium text-[#101010]">Accent color</span>
                    <div className="flex items-center gap-2">
                      <div className="h-4 w-4 rounded-full bg-[#1a1a1a]" />
                      <p className="m-0 text-sm text-[#616161]">Graphite</p>
                    </div>
                  </div>

                  <div
                    onClick={async () => {
                      await signOut();
                      window.location.href = "/login";
                    }}
                    className="group flex cursor-pointer items-center justify-between px-2 py-4 transition-colors hover:bg-[#fee2e2]/30"
                  >
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-[#b91c1c]">Sign out</span>
                      <p className="m-0 text-xs text-[#616161]">
                        Securely terminate your current session on this device.
                      </p>
                    </div>
                    <LogOut className="h-4 w-4 text-[#b91c1c]" />
                  </div>
                </div>
              ) : (
                <div className="flex h-[320px] items-center justify-center text-sm text-[#616161]">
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
