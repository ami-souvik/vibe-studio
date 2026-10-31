"use client";

import { useSession } from "@/lib/auth/auth-client";
import { useEffect, useState } from "react";
import {
  Activity,
  Plus,
  ArrowUpRight,
  Target,
  Layout,
  FileText,
  DollarSign,
  Landmark,
  MapPin,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "shared";
import { PageHeader } from "@/components/dashboard/page-header";
import { PageContainer } from "@/components/dashboard/page-container";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

interface DashboardStats {
  leads: { total: number; new: number; contacted: number; qualified: number; converted: number };
  projects: { total: number; active: number };
  quotations: { total: number; pending: number };
  payments: { paidThisMonth: number };
}

function formatCurrency(n: number) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(0)}K`;
  return `₹${n}`;
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const firstName = session?.user?.name?.split(" ")[0] || "Artist";

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then((r) => r.json())
      .then((data) => setStats(data))
      .catch(console.error)
      .finally(() => setStatsLoading(false));
  }, []);

  const statCards = [
    {
      label: "Active Projects",
      value: statsLoading ? null : (stats?.projects.active ?? 0),
      icon: Layout,
      iconBg: "bg-[#1B2F52]",
      iconColor: "text-[#5CA8FF]",
      trend: statsLoading ? "—" : `${stats?.projects.total ?? 0} total`,
      route: "/projects",
    },
    {
      label: "New Leads",
      value: statsLoading ? null : (stats?.leads.new ?? 0),
      icon: Target,
      iconBg: "bg-[#2A1A12]",
      iconColor: "text-[#F05722]",
      trend: statsLoading ? "—" : `${stats?.leads.total ?? 0} total`,
      route: "/leads",
    },
    {
      label: "Pending Quotes",
      value: statsLoading ? null : (stats?.quotations.pending ?? 0),
      icon: FileText,
      iconBg: "bg-[#212436]",
      iconColor: "text-[#9498B8]",
      trend: statsLoading ? "—" : `${stats?.quotations.total ?? 0} total`,
      route: "/quotation",
    },
    {
      label: "Paid This Month",
      value: statsLoading ? null : formatCurrency(stats?.payments.paidThisMonth ?? 0),
      icon: DollarSign,
      iconBg: "bg-[#172E22]",
      iconColor: "text-[#4ADE80]",
      trend: "Collected revenue",
      route: "/payments",
    },
  ];

  return (
    <PageContainer className="flex-1 overflow-y-auto p-6 md:p-8">
      <PageHeader
        title={`Bonjour, ${firstName}!`}
        description="Your atelier's master command for the day."
        actions={
          <Button onClick={() => router.push("/leads")}>
            <Plus className="size-4 mr-1.5" />
            Add Lead
          </Button>
        }
      />

      {/* Live Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-2">
        {statCards.map((stat, i) => (
          <div
            key={i}
            className="group cursor-pointer bg-[#1A1D2B] border border-[#2A2D3E] rounded-2xl p-5 hover:border-[#363A52] transition-all"
            onClick={() => router.push(stat.route)}
          >
            <div className="flex items-center justify-between mb-4">
              <div className={cn("p-2.5 rounded-xl", stat.iconBg)}>
                <stat.icon className={cn("w-5 h-5", stat.iconColor)} />
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#5C6080] opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9498B8]">
                {stat.label}
              </p>
              <h3 className="text-2xl font-bold text-[#F0F2FA] leading-none">
                {stat.value === null ? <Skeleton className="h-7 w-20 mt-1" /> : stat.value}
              </h3>
              <p className="text-xs text-[#5C6080] pt-1">{stat.trend}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        {/* Lead Pipeline Summary */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#9498B8] flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Lead Pipeline
            </h3>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-[#5C6080]"
              onClick={() => router.push("/leads")}
            >
              View All
            </Button>
          </div>

          <div className="bg-[#1A1D2B] border border-[#2A2D3E] rounded-2xl overflow-hidden">
            {statsLoading ? (
              <div className="p-4 space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full rounded-lg" />
                ))}
              </div>
            ) : (
              [
                { label: "New", key: "new", color: "bg-yellow-500" },
                { label: "Contacted", key: "contacted", color: "bg-blue-500" },
                { label: "Qualified", key: "qualified", color: "bg-purple-500" },
                { label: "Converted", key: "converted", color: "bg-emerald-500" },
              ].map((row) => {
                const count = stats?.leads[row.key as keyof typeof stats.leads] ?? 0;
                const total = stats?.leads.total || 1;
                const pct = Math.round((count / total) * 100);
                return (
                  <div
                    key={row.key}
                    className="flex items-center justify-between px-5 py-3.5 border-b border-[#2A2D3E] last:border-0 hover:bg-[#212436] transition-colors cursor-pointer"
                    onClick={() => router.push(`/leads?status=${row.key}`)}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn("w-2 h-2 rounded-full", row.color)} />
                      <span className="text-sm text-[#F0F2FA] font-medium">{row.label}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-24 h-1.5 bg-[#2A2D3E] rounded-full overflow-hidden">
                        <div
                          className={cn("h-full rounded-full", row.color)}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-sm font-bold text-[#F0F2FA] w-6 text-right">
                        {count}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#9498B8]">
            Quick Actions
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              {
                label: "New Quotation",
                route: "/quotation/new",
                icon: FileText,
                iconBg: "bg-[#1B2F52]",
                iconColor: "text-[#5CA8FF]",
              },
              {
                label: "Open Tasks",
                route: "/tasks",
                icon: Activity,
                iconBg: "bg-[#2A1A12]",
                iconColor: "text-[#F05722]",
              },
              {
                label: "Inventory",
                route: "/inventory",
                icon: Landmark,
                iconBg: "bg-[#212436]",
                iconColor: "text-[#9498B8]",
              },
              {
                label: "Site Surveys",
                route: "/site-visit",
                icon: MapPin,
                iconBg: "bg-[#2A2218]",
                iconColor: "text-[#FBBF24]",
              },
            ].map((action, i) => (
              <div
                key={i}
                className="bg-[#1A1D2B] border border-[#2A2D3E] rounded-2xl p-5 hover:border-[#363A52] transition-all text-center cursor-pointer group"
                onClick={() => router.push(action.route)}
              >
                <div
                  className={cn(
                    "w-11 h-11 rounded-2xl mx-auto mb-3 flex items-center justify-center group-hover:scale-110 transition-transform",
                    action.iconBg
                  )}
                >
                  <action.icon className={cn("w-5 h-5", action.iconColor)} />
                </div>
                <p className="text-xs font-semibold text-[#F0F2FA] uppercase tracking-wide">
                  {action.label}
                </p>
              </div>
            ))}
          </div>

          <div
            className="bg-[#1E2E6B] border border-[#2A3D7A] rounded-2xl p-6 relative overflow-hidden cursor-pointer"
            onClick={() => router.push("/master-list")}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--accent-default)]/10 blur-3xl -mr-8 -mt-8" />
            <div className="relative z-10 space-y-3">
              <h4 className="text-base font-bold tracking-tight text-[#F0F2FA]">
                Manage Pricing Catalog
              </h4>
              <p className="text-sm text-[#9498B8] leading-relaxed max-w-[220px]">
                Keep your pricing current. Update the master rate list for all new estimations.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="border-[var(--accent-default)]/40 text-[#7FA3FF] hover:bg-[var(--accent-default)]/10"
              >
                Open Price List
              </Button>
            </div>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
