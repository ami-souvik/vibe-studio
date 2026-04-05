"use client";

import { useEffect, useState, useMemo, Fragment } from "react";
import { Button } from "@/components/ui/button";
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

import { PageHeader } from "@/components/dashboard/page-header";
import { PageContainer } from "@/components/dashboard/page-container";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { TransactionDialog } from "@/components/finance/transaction-dialog";
import { Card, CardContent, CardHeader } from "@/components/ui/core";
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
    Object.entries(FINANCE_CATEGORIES).forEach(([_, subs]) => {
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
        toast.success("Fiscal record purged");
        fetchTransactions();
      } else {
        toast.error("Failed to purge record");
      }
    } catch (e) {
      console.error(e);
      toast.error("Network error during purge");
    }
  };

  const handleEdit = (t: Transaction, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingTransaction(t);
    setIsDialogOpen(true);
  };

  return (
    <PageContainer>
      <PageHeader
        title="Fiscal Intelligence"
        description="Daily fiscal ledger and operational capital tracking."
        actions={
          <div className="flex gap-3">
            <div className="hidden md:flex bg-slate-100 p-1 rounded-none border-2 border-slate-900">
              <Button
                variant={viewMode === "grid" ? "default" : "ghost"}
                size="sm"
                className="rounded-none h-8 text-[10px] font-black uppercase tracking-widest px-4"
                onClick={() => setViewMode("grid")}
              >
                <LayoutGrid className="w-3 h-3 mr-2" />
                Streamline
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "ghost"}
                size="sm"
                className="rounded-none h-8 text-[10px] font-black uppercase tracking-widest px-4"
                onClick={() => setViewMode("list")}
              >
                <List className="w-3 h-3 mr-2" />
                Ledger
              </Button>
            </div>
            <Button
              onClick={() => {
                setEditingTransaction(null);
                setIsDialogOpen(true);
              }}
              className="rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]"
            >
              <Plus className="w-4 h-4 mr-2" />
              Fiscal Record
            </Button>
          </div>
        }
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8 mt-4">
        <Card className="rounded-none border-2 border-slate-900/5 bg-slate-50/50 shadow-none">
          <CardContent className="p-6">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Opening Pool
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold font-serif italic">
                  ₹{stats.startBalance.toLocaleString()}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-none border-2 border-slate-900 shadow-[8px_8px_0px_0px_rgba(34,197,94,0.1)] bg-white">
          <CardHeader className="p-4 pb-0 border-none">
            <TrendingUp className="w-4 h-4 text-green-500" />
          </CardHeader>
          <CardContent className="p-6 pt-2">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Infusion
              </span>
              <span className="text-2xl font-bold font-serif italic text-green-600">
                ₹{stats.income.toLocaleString()}
              </span>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-none border-2 border-slate-900 shadow-[8px_8px_0px_0px_rgba(239,68,68,0.1)] bg-white">
          <CardHeader className="p-4 pb-0 border-none">
            <TrendingDown className="w-4 h-4 text-red-500" />
          </CardHeader>
          <CardContent className="p-6 pt-2">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Outflow
              </span>
              <span className="text-2xl font-bold font-serif italic text-red-600">
                ₹{stats.expense.toLocaleString()}
              </span>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-none border-2 border-slate-900 bg-zinc-900 text-white shadow-[12px_12px_0px_0px_rgba(0,0,0,0.1)]">
          <CardHeader className="p-4 pb-0 border-none">
            <Wallet className="w-4 h-4 text-white/50" />
          </CardHeader>
          <CardContent className="p-6 pt-2">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-100/50">
                Current Liquidity
              </span>
              <span className="text-2xl font-bold font-serif italic">
                ₹{stats.balance.toLocaleString()}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Month Selector */}
      <div className="flex items-center justify-between mb-6 bg-white border border-slate-100 p-4 rounded-xl shadow-sm">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleMonthChange(-1)}
            className="rounded-full"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <div className="text-sm font-black uppercase tracking-[0.2em] text-zinc-900">
            {selectedMonth.toLocaleString("default", { month: "long", year: "numeric" })}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleMonthChange(1)}
            className="rounded-full"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex gap-2 text-[10px] font-bold text-slate-400">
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
        <div className="py-20 text-center animate-pulse text-slate-400 font-black uppercase tracking-widest text-[10px]">
          Synthesizing fiscal records...
        </div>
      ) : viewMode === "grid" ? (
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow className="hover:bg-transparent">
              <TableHead className="sticky left-0 z-20 bg-slate-50 min-w-[200px] font-black uppercase text-[10px] tracking-widest">
                Category / Day
              </TableHead>
              {days.map((d) => (
                <TableHead
                  key={d}
                  className="text-center font-bold px-4 py-3 min-w-[60px] text-zinc-400 border-r border-slate-100"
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
                  className="bg-zinc-900/5 hover:bg-zinc-900/5 border-b border-slate-200"
                >
                  <TableCell
                    colSpan={daysInMonth + 1}
                    className="py-2 px-4 font-black uppercase tracking-widest text-[9px] text-zinc-400"
                  >
                    {category.replace("_", " ")}
                  </TableCell>
                  <TableCell className="sticky right-0 z-10 bg-slate-50/80 backdrop-blur-sm" />
                </TableRow>
                {subCats.map((sub) => {
                  const subTotal = days.reduce(
                    (sum, d) => sum + Math.abs(gridData[sub]?.[d] || 0),
                    0
                  );
                  return (
                    <TableRow
                      key={sub}
                      className="group hover:bg-slate-50 transition-colors border-slate-100"
                    >
                      <TableCell className="sticky left-0 z-10 bg-white group-hover:bg-slate-50 text-xs font-bold text-zinc-900 py-4 px-6 shrink-0 truncate max-w-[200px]">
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
                      <TableCell className="sticky right-0 z-10 bg-white group-hover:bg-slate-50 text-right px-4 font-black text-[11px] tabular-nums">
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
      ) : (
        <div className="bg-white overflow-hidden">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow>
                <TableHead className="font-black text-[10px] uppercase tracking-widest py-4 px-6">
                  Entry Context
                </TableHead>
                <TableHead className="font-black text-[10px] uppercase tracking-widest text-center">
                  Reference
                </TableHead>
                <TableHead className="font-black text-[10px] uppercase tracking-widest text-right px-6">
                  Magnitude (INR)
                </TableHead>
                <TableHead className="font-black text-[10px] uppercase tracking-widest text-center">
                  Temporal Trace
                </TableHead>
                <TableHead className="font-black text-[10px] uppercase tracking-widest text-right pr-6">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTransactions.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="py-20 text-center text-slate-300 italic font-serif"
                  >
                    No fiscal records captured for this month.
                  </TableCell>
                </TableRow>
              ) : (
                filteredTransactions
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .map((t) => (
                    <TableRow
                      key={t.id}
                      className="group hover:bg-slate-50/50 transition-colors cursor-pointer"
                      onClick={(e) => handleEdit(t, e)}
                    >
                      <TableCell className="px-6 py-5">
                        <div className="flex flex-col">
                          <span className="font-bold text-zinc-900 text-sm">{t.subCategory}</span>
                          <span className="text-[10px] text-slate-400 font-medium uppercase tracking-widest flex items-center gap-2">
                            {t.category}{" "}
                            {t.description && (
                              <span className="italic normal-case truncate max-w-[200px] border-l pl-2 border-slate-200">
                                {t.description}
                              </span>
                            )}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        {t.projectId ? (
                          <StatusBadge
                            label={projects[t.projectId] || "Project"}
                            variant="blue"
                            dot={false}
                            className="bg-blue-50 border-none text-[9px] px-2 py-0.5"
                          />
                        ) : (
                          <span className="text-[10px] font-black uppercase text-slate-300">
                            Studio Level
                          </span>
                        )}
                      </TableCell>
                      <TableCell
                        className={cn(
                          "font-black tabular-nums text-right px-6",
                          t.type === "income" ? "text-green-600" : "text-zinc-900"
                        )}
                      >
                        {t.type === "income" ? "+" : "-"}₹{t.amount.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-center">
                        <StatusBadge
                          label={new Date(t.date).toLocaleDateString()}
                          variant="zinc"
                          className="bg-slate-50 border-none"
                        />
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all rounded-full"
                            onClick={(e) => handleDelete(t.id, e)}
                          >
                            <Trash className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
              )}
            </TableBody>
          </Table>
        </div>
      )}

      <TransactionDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        transaction={editingTransaction}
        onSuccess={fetchTransactions}
      />
    </PageContainer>
  );
}
