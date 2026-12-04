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
import { Button, Card, PageHeader } from "@polaris-frame/ui";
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
      iconBg: "bg-[#d6f2ff]",
      iconColor: "text-[#0d5c82]",
      trend: statsLoading ? "—" : `${stats?.projects.total ?? 0} total`,
      route: "/projects",
    },
    {
      label: "New Leads",
      value: statsLoading ? null : (stats?.leads.new ?? 0),
      icon: Target,
      iconBg: "bg-[#fef3c7]",
      iconColor: "text-[#92400e]",
      trend: statsLoading ? "—" : `${stats?.leads.total ?? 0} total`,
      route: "/leads",
    },
    {
      label: "Pending Quotes",
      value: statsLoading ? null : (stats?.quotations.pending ?? 0),
      icon: FileText,
      iconBg: "bg-[#f2f2f2]",
      iconColor: "text-[#616161]",
      trend: statsLoading ? "—" : `${stats?.quotations.total ?? 0} total`,
      route: "/quotation",
    },
    {
      label: "Paid This Month",
      value: statsLoading ? null : formatCurrency(stats?.payments.paidThisMonth ?? 0),
      icon: DollarSign,
      iconBg: "bg-[#dcfce7]",
      iconColor: "text-[#166534]",
      trend: "Collected revenue",
      route: "/payments",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <PageHeader
        title={`Bonjour, ${firstName}!`}
        subtitle="Your atelier's master command for the day."
        actions={
          <Button variant="primary" onClick={() => router.push("/leads")}>
            <Plus className="h-3.5 w-3.5" />
            Add Lead
          </Button>
        }
      />

      {/* Live Stats */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, i) => (
          <Card
            key={i}
            className="group cursor-pointer transition-shadow hover:shadow-[0_12px_20px_-10px_rgba(0,0,0,0.16),0_0_0_1px_rgba(0,0,0,0.09)]"
          >
            <div onClick={() => router.push(stat.route)}>
              <div className="mb-3 flex items-center justify-between">
                <div className={cn("rounded-lg p-2", stat.iconBg)}>
                  <stat.icon className={cn("h-4 w-4", stat.iconColor)} />
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#8a8a8a] opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
              </div>
              <div className="space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#616161]">
                  {stat.label}
                </p>
                <h3 className="text-2xl font-semibold leading-none text-[#101010] tabular-nums">
                  {stat.value === null ? (
                    <Skeleton className="mt-1 h-7 w-20 bg-[#f2f2f2]" />
                  ) : (
                    stat.value
                  )}
                </h3>
                <p className="pt-1 text-xs text-[#8a8a8a]">{stat.trend}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Lead Pipeline Summary */}
        <Card
          title={
            <span className="inline-flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#616161]" />
              Lead Pipeline
            </span>
          }
          actions={
            <Button variant="ghost" size="sm" onClick={() => router.push("/leads")}>
              View All
            </Button>
          }
          padded={false}
        >
          {statsLoading ? (
            <div className="space-y-2.5 p-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full rounded-lg bg-[#f2f2f2]" />
              ))}
            </div>
          ) : (
            <div className="divide-y divide-black/8">
              {[
                { label: "New", key: "new", color: "bg-amber-500" },
                { label: "Contacted", key: "contacted", color: "bg-sky-500" },
                { label: "Qualified", key: "qualified", color: "bg-violet-500" },
                { label: "Converted", key: "converted", color: "bg-emerald-500" },
              ].map((row) => {
                const count = stats?.leads[row.key as keyof typeof stats.leads] ?? 0;
                const total = stats?.leads.total || 1;
                const pct = Math.round((count / total) * 100);
                return (
                  <div
                    key={row.key}
                    className="flex cursor-pointer items-center justify-between px-4 py-3 transition-colors hover:bg-[#f7f7f7]"
                    onClick={() => router.push(`/leads?status=${row.key}`)}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className={cn("h-2 w-2 rounded-full", row.color)} />
                      <span className="text-[13px] font-medium text-[#101010]">{row.label}</span>
                    </div>
                    <div className="flex items-center gap-3.5">
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[#f2f2f2]">
                        <div
                          className={cn("h-full rounded-full", row.color)}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-6 text-right text-[13px] font-semibold text-[#101010] tabular-nums">
                        {count}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Quick Actions */}
        <div className="space-y-4">
          <Card title="Quick Actions">
            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  label: "New Quotation",
                  route: "/quotation/new",
                  icon: FileText,
                  iconBg: "bg-[#d6f2ff]",
                  iconColor: "text-[#0d5c82]",
                },
                {
                  label: "Open Tasks",
                  route: "/tasks",
                  icon: Activity,
                  iconBg: "bg-[#fef3c7]",
                  iconColor: "text-[#92400e]",
                },
                {
                  label: "Inventory",
                  route: "/inventory",
                  icon: Landmark,
                  iconBg: "bg-[#f2f2f2]",
                  iconColor: "text-[#616161]",
                },
                {
                  label: "Site Surveys",
                  route: "/site-visit",
                  icon: MapPin,
                  iconBg: "bg-[#dcfce7]",
                  iconColor: "text-[#166534]",
                },
              ].map((action, i) => (
                <button
                  key={i}
                  type="button"
                  className="group flex cursor-pointer flex-col items-center rounded-xl border border-black/8 bg-[#f7f7f7] p-4 text-center transition-colors hover:bg-[#f2f2f2]"
                  onClick={() => router.push(action.route)}
                >
                  <div
                    className={cn(
                      "mb-2.5 flex h-10 w-10 items-center justify-center rounded-xl transition-transform group-hover:scale-105",
                      action.iconBg
                    )}
                  >
                    <action.icon className={cn("h-4 w-4", action.iconColor)} />
                  </div>
                  <span className="text-xs font-semibold text-[#101010]">{action.label}</span>
                </button>
              ))}
            </div>
          </Card>

          <Card muted>
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-[#101010]">Manage Pricing Catalog</h4>
                <p className="text-xs leading-relaxed text-[#616161]">
                  Keep your pricing current. Update the master rate list for all new estimations.
                </p>
              </div>
              <Button variant="primary" size="sm" onClick={() => router.push("/master-list")}>
                Open Price List
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
