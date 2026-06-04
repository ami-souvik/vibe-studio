"use client";

import { useEffect, useState, useMemo, Fragment } from "react";
import { Button, PageLayout } from "shared";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Transaction, FINANCE_CATEGORIES, Project } from "@/types";
import {
  Plus,
  TrendingUp,
  TrendingDown,
  Wallet,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  Trash,
} from "lucide-react";

import { StatusBadge } from "@/components/dashboard/status-badge";
import { TransactionDialog } from "@/components/finance/transaction-dialog";
import { MobileCard } from "@/components/dashboard/mobile-card";
import { ResponsiveView } from "@/components/dashboard/responsive-view";
import { Card, CardContent, CardHeader } from "@/components/ui/core";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function FinancePage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [projects, setProjects] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"list" | "grid">("grid");
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const fetchTransactions = async () => {
    try {
      const [transRes, projectsRes] = await Promise.all([
        fetch("/api/transactions"),
        fetch("/api/projects"),
      ]);
      const transData = await transRes.json();
      const projectsData = await projectsRes.json();

      const projectMap: Record<string, string> = {};
      if (Array.isArray(projectsData)) {
        projectsData.forEach((p: Project) => {
          projectMap[p.id] = p.name;
        });
      }

      setTransactions(Array.isArray(transData) ? transData : []);
      setProjects(projectMap);
    } catch (e) {
      console.error(e);
      toast.error("Failed to pulse finance archives");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const daysInMonth = new Date(
    selectedMonth.getFullYear(),
    selectedMonth.getMonth() + 1,
    0
  ).getDate();

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const d = new Date(t.date);
      return (
        d.getMonth() === selectedMonth.getMonth() && d.getFullYear() === selectedMonth.getFullYear()
      );
    });
  }, [transactions, selectedMonth]);

  const stats = useMemo(() => {
    const income = filteredTransactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);
    const expense = filteredTransactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);

    // Starting balance - for now default to a number or let them set it
    const startBalance = 155000;

    return {
      income,
      expense,
      balance: startBalance + income - expense,
      startBalance,
    };
  }, [filteredTransactions]);

  const gridData = useMemo(() => {
    const data: Record<string, Record<number, number>> = {};

    // Initialize structure
    Object.entries(FINANCE_CATEGORIES).forEach(([, subs]) => {
      subs.forEach((sub) => {
        data[sub] = {};
        days.forEach((d) => (data[sub][d] = 0));
      });
    });

    // Populate
    filteredTransactions.forEach((t) => {
      const d = new Date(t.date).getDate();
      if (data[t.subCategory]) {
        // Handle income vs expense in grid if needed, for now just sum
        data[t.subCategory][d] += t.type === "income" ? t.amount : -t.amount;
      }
    });

    return data;
  }, [filteredTransactions, days]);

  const handleMonthChange = (offset: number) => {
    const next = new Date(selectedMonth);
    next.setMonth(next.getMonth() + offset);
    setSelectedMonth(next);
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this fiscal record?")) return;

    try {
      const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Billing record deleted successfully");
        fetchTransactions();
      } else {
        toast.error("Failed to delete record");
      }
    } catch (e) {
      console.error(e);
      toast.error("Network error during deletion");
    }
  };

  const handleEdit = (t: Transaction, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingTransaction(t);
    setIsDialogOpen(true);
  };

  return (
    <PageLayout
      title="Fiscal Intelligence"
      description="Daily fiscal ledger and operational capital tracking."
      actions={
        <div className="flex items-center gap-3">
          <div className="flex gap-1 p-1 rounded-xl border border-[#2A2D3E] bg-[#13161F]">
            <Button
              variant={viewMode === "grid" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("grid")}
            >
              <LayoutGrid className="size-4" />
              <span className="hidden sm:inline">Streamline</span>
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("list")}
            >
              <List className="size-4" />
              <span className="hidden sm:inline">Ledger</span>
            </Button>
          </div>
          <Button
            onClick={() => {
              setEditingTransaction(null);
              setIsDialogOpen(true);
            }}
          >
            <Plus className="size-4" />
            <span className="hidden sm:inline">Add Record</span>
          </Button>
        </div>
      }
    >
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8 mt-4">
        <Card>
          <CardHeader className="p-4 pb-0 border-none">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
              Opening Pool
            </span>
          </CardHeader>
          <CardContent>
            <span className="text-2xl font-bold font-serif italic">
              ₹{stats.startBalance.toLocaleString()}
            </span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="p-4 pb-0 border-none">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                Infusion
              </span>
              <TrendingUp className="w-4 h-4 text-green-500" />
            </div>
          </CardHeader>
          <CardContent className="p-6 pt-2">
            <span className="text-2xl font-bold font-serif italic text-green-600">
              ₹{stats.income.toLocaleString()}
            </span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="p-4 pb-0 border-none">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                Outflow
              </span>
              <TrendingDown className="w-4 h-4 text-red-500" />
            </div>
          </CardHeader>
          <CardContent className="p-6 pt-2">
            <span className="text-2xl font-bold font-serif italic text-red-600">
              ₹{stats.expense.toLocaleString()}
            </span>
          </CardContent>
        </Card>
        <Card className="bg-zinc-900 text-white">
          <CardHeader className="p-4 pb-0 border-none">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                Current Liquidity
              </span>
              <Wallet className="w-4 h-4 text-white/50" />
            </div>
          </CardHeader>
          <CardContent className="p-6 pt-2">
            <span className="text-2xl font-bold font-serif italic">
              ₹{stats.balance.toLocaleString()}
            </span>
          </CardContent>
        </Card>
      </div>

      {/* Month Selector */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6 bg-[#1A1D2B] border border-[#2A2D3E] p-4 rounded-xl shadow-sm">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => handleMonthChange(-1)}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <div className="text-sm font-black uppercase tracking-[0.2em] text-[#F0F2FA]">
            {selectedMonth.toLocaleString("default", { month: "long", year: "numeric" })}
          </div>
          <Button variant="ghost" size="icon" onClick={() => handleMonthChange(1)}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex gap-4 text-[10px] font-bold text-[#9498B8]">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            Income
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-red-500" />
            Expense
          </div>
        </div>
      </div>

      {loading ? (
        <div className="space-y-2 mt-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-xl" />
          ))}
        </div>
      ) : viewMode === "grid" ? (
        <div className="overflow-x-auto rounded-2xl border border-[#2A2D3E]">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="sticky left-0 z-20 bg-[#212436] min-w-[200px] font-black uppercase text-[10px] tracking-widest">
                  Category / Day
                </TableHead>
                {days.map((d) => (
                  <TableHead
                    key={d}
                    className="text-center font-bold px-4 py-3 min-w-[60px] text-zinc-400 border-r border-[#2A2D3E]"
                  >
                    {d}
                  </TableHead>
                ))}
                <TableHead className="sticky right-0 z-20 text-center font-black bg-slate-100 min-w-[100px] text-[10px] uppercase tracking-widest">
                  Total
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Object.entries(FINANCE_CATEGORIES).map(([category, subCats]) => (
                <Fragment key={category}>
                  <TableRow
                    key={category}
                    className="bg-zinc-900/5 hover:bg-zinc-900/5 border-b border-[#363A52]"
                  >
                    <TableCell
                      colSpan={daysInMonth + 1}
                      className="py-2 px-4 font-black uppercase tracking-widest text-[9px] text-zinc-400"
                    >
                      {category.replace("_", " ")}
                    </TableCell>
                    <TableCell className="sticky right-0 z-10 bg-[#212436]/80 backdrop-blur-sm" />
                  </TableRow>
                  {subCats.map((sub) => {
                    const subTotal = days.reduce(
                      (sum, d) => sum + Math.abs(gridData[sub]?.[d] || 0),
                      0
                    );
                    return (
                      <TableRow
                        key={sub}
                        className="group hover:bg-[#212436] transition-colors border-[#2A2D3E]"
                      >
                        <TableCell className="sticky left-0 z-10 bg-[#1A1D2B] group-hover:bg-[#212436] text-xs font-bold text-[#F0F2FA] py-4 px-6 shrink-0 truncate max-w-[200px]">
                          {sub}
                        </TableCell>
                        {days.map((d) => {
                          const val = gridData[sub]?.[d] || 0;
                          return (
                            <TableCell
                              key={d}
                              className={cn(
                                "text-center text-[11px] font-mono border-r border-slate-50 tabular-nums",
                                val > 0
                                  ? "text-green-600 font-bold"
                                  : val < 0
                                    ? "text-red-500 font-bold"
                                    : "text-slate-100"
                              )}
                            >
                              {val !== 0 ? Math.abs(val).toLocaleString() : "—"}
                            </TableCell>
                          );
                        })}
                        <TableCell className="sticky right-0 z-10 bg-[#1A1D2B] group-hover:bg-[#212436] text-right px-4 font-black text-[11px] tabular-nums">
                          {subTotal > 0 ? subTotal.toLocaleString() : "—"}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </Fragment>
              ))}
              {/* Daily Summary Row */}
              <TableRow className="bg-zinc-800 text-white hover:bg-zinc-900">
                <TableCell className="sticky left-0 z-10 text-white bg-zinc-800 font-black uppercase text-[10px] tracking-widest px-6 py-4">
                  Daily Liquidity
                </TableCell>
                {days.map((d) => {
                  const runningBalance =
                    stats.startBalance +
                    transactions
                      .filter((t) => {
                        const tDate = new Date(t.date);
                        return (
                          tDate.getMonth() === selectedMonth.getMonth() &&
                          tDate.getFullYear() === selectedMonth.getFullYear() &&
                          tDate.getDate() <= d
                        );
                      })
                      .reduce((sum, t) => sum + (t.type === "income" ? t.amount : -t.amount), 0);

                  return (
                    <TableCell
                      key={d}
                      className="text-center font-black text-[10px] text-white tabular-nums"
                    >
                      {runningBalance.toLocaleString()}
                    </TableCell>
                  );
                })}
                <TableCell className="sticky right-0 z-10 text-right px-4 text-white bg-zinc-800 font-black text-[10px] tabular-nums shadow-xl">
                  {stats.balance.toLocaleString()}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      ) : (
        /* Ledger view — consistent table styling + MobileCard for mobile */
        <ResponsiveView
          desktop={
            <div className="rounded-2xl border border-[#2A2D3E] overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="px-6">Description</TableHead>
                    <TableHead>Project</TableHead>
                    <TableHead className="text-right px-6">Amount (INR)</TableHead>
                    <TableHead className="text-center">Date</TableHead>
                    <TableHead className="text-right pr-6">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTransactions.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="py-20 text-center text-[#5C6080] italic font-serif"
                      >
                        No records found for this month.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredTransactions
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .map((t) => (
                        <TableRow
                          key={t.id}
                          className="group hover:bg-[#212436]/50 transition-colors cursor-pointer"
                          onClick={(e) => handleEdit(t, e)}
                        >
                          <TableCell className="px-6 py-4">
                            <div className="flex flex-col">
                              <span className="font-bold text-[#F0F2FA] text-sm">
                                {t.subCategory}
                              </span>
                              <span className="text-[10px] text-[#9498B8] uppercase tracking-widest flex items-center gap-2">
                                {t.category}
                                {t.description && (
                                  <span className="italic normal-case truncate max-w-[180px] border-l pl-2 border-[#363A52]">
                                    {t.description}
                                  </span>
                                )}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            {t.projectId ? (
                              <StatusBadge
                                label={projects[t.projectId] || "Project"}
                                variant="blue"
                                dot={false}
                              />
                            ) : (
                              <span className="text-[10px] font-bold uppercase text-[#5C6080]">
                                Studio
                              </span>
                            )}
                          </TableCell>
                          <TableCell
                            className={cn(
                              "font-bold tabular-nums text-right px-6",
                              t.type === "income" ? "text-green-500" : "text-[#F0F2FA]"
                            )}
                          >
                            {t.type === "income" ? "+" : "−"}₹{t.amount.toLocaleString()}
                          </TableCell>
                          <TableCell className="text-center text-xs text-[#9498B8]">
                            {new Date(t.date).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                            })}
                          </TableCell>
                          <TableCell className="text-right pr-6">
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="text-[#5C6080] hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                              onClick={(e) => handleDelete(t.id, e)}
                            >
                              <Trash className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                  )}
                </TableBody>
              </Table>
            </div>
          }
          mobile={
            <div className="space-y-3">
              {filteredTransactions.length === 0 ? (
                <p className="text-center text-[#5C6080] py-16 italic">
                  No records for this month.
                </p>
              ) : (
                filteredTransactions
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .map((t) => (
                    <MobileCard
                      key={t.id}
                      title={t.subCategory}
                      subtitle={t.description || t.category}
                      status={
                        <StatusBadge
                          label={t.type === "income" ? "Income" : "Expense"}
                          variant={t.type === "income" ? "green" : "red"}
                        />
                      }
                      details={[
                        {
                          label: "Amount",
                          value: (
                            <span
                              className={cn(
                                "font-bold",
                                t.type === "income" ? "text-green-500" : "text-[#F0F2FA]"
                              )}
                            >
                              {t.type === "income" ? "+" : "−"}₹{t.amount.toLocaleString()}
                            </span>
                          ),
                        },
                        {
                          label: "Date",
                          value: new Date(t.date).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          }),
                        },
                        {
                          label: "Project",
                          value: t.projectId ? projects[t.projectId] || "Project" : "Studio",
                        },
                        { label: "Category", value: t.category },
                      ]}
                      onClick={() => {
                        setEditingTransaction(t);
                        setIsDialogOpen(true);
                      }}
                    />
                  ))
              )}
            </div>
          }
        />
      )}

      <TransactionDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        transaction={editingTransaction}
        onSuccess={fetchTransactions}
      />
    </PageLayout>
  );
}
