"use client";

import { useEffect, useState, useMemo } from "react";
import { Button, PageLayout } from "shared";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Transaction, Project } from "@/types";
import {
  Plus,
  TrendingUp,
  TrendingDown,
  Wallet,
  ChevronLeft,
  ChevronRight,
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
      toast.error("Failed to load transactions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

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
    const startBalance = 155000;
    return { income, expense, balance: startBalance + income - expense, startBalance };
  }, [filteredTransactions]);

  const handleMonthChange = (offset: number) => {
    const next = new Date(selectedMonth);
    next.setMonth(next.getMonth() + offset);
    setSelectedMonth(next);
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Delete this transaction?")) return;
    try {
      const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Transaction deleted");
        fetchTransactions();
      } else {
        toast.error("Failed to delete transaction");
      }
    } catch (e) {
      console.error(e);
      toast.error("Network error");
    }
  };

  const handleEdit = (t: Transaction, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingTransaction(t);
    setIsDialogOpen(true);
  };

  const sortedTransactions = useMemo(
    () =>
      [...filteredTransactions].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      ),
    [filteredTransactions]
  );

  return (
    <PageLayout
      title="Finance"
      description="Track income and expenses for the month."
      actions={
        <Button
          onClick={() => {
            setEditingTransaction(null);
            setIsDialogOpen(true);
          }}
        >
          <Plus className="size-4" />
          <span className="hidden sm:inline">Add Transaction</span>
        </Button>
      }
    >
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 mt-4">
        <Card>
          <CardHeader className="p-4 pb-0 border-none">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Opening Balance
            </span>
          </CardHeader>
          <CardContent className="p-4 pt-1">
            <span className="text-xl font-bold">₹{stats.startBalance.toLocaleString()}</span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="p-4 pb-0 border-none">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                Income
              </span>
              <TrendingUp className="w-3.5 h-3.5 text-green-500" />
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-1">
            <span className="text-xl font-bold text-green-600">
              ₹{stats.income.toLocaleString()}
            </span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="p-4 pb-0 border-none">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                Expenses
              </span>
              <TrendingDown className="w-3.5 h-3.5 text-red-500" />
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-1">
            <span className="text-xl font-bold text-red-500">
              ₹{stats.expense.toLocaleString()}
            </span>
          </CardContent>
        </Card>
        <Card className="bg-zinc-900 text-white">
          <CardHeader className="p-4 pb-0 border-none">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
                Net Balance
              </span>
              <Wallet className="w-3.5 h-3.5 text-white/50" />
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-1">
            <span className="text-xl font-bold">₹{stats.balance.toLocaleString()}</span>
          </CardContent>
        </Card>
      </div>

      {/* Month Selector */}
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => handleMonthChange(-1)}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm font-semibold text-zinc-700 min-w-[140px] text-center">
            {selectedMonth.toLocaleString("default", { month: "long", year: "numeric" })}
          </span>
          <Button variant="ghost" size="icon" onClick={() => handleMonthChange(1)}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex gap-3 text-[11px] font-medium text-slate-500">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            Income
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-red-500" />
            Expense
          </div>
        </div>
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <ResponsiveView
          desktop={
            <Table>
              <TableHeader>
                <tr>
                  <TableHead className="px-6">Description</TableHead>
                  <TableHead>Project</TableHead>
                  <TableHead className="text-right px-6">Amount</TableHead>
                  <TableHead className="text-center">Date</TableHead>
                  <TableHead className="text-right pr-6">Actions</TableHead>
                </tr>
              </TableHeader>
              <TableBody>
                {sortedTransactions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-20 text-center text-slate-400">
                      No transactions for this month.
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedTransactions.map((t) => (
                    <TableRow
                      key={t.id}
                      className="group cursor-pointer"
                      onClick={(e) => handleEdit(t, e)}
                    >
                      <TableCell className="px-6 py-4">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-semibold text-[#F0F2FA] hover:text-[#7FA3FF] transition-colors">
                            {t.subCategory}
                          </span>
                          <span className="text-xs text-[#5C6080] font-mono mt-0.5">
                            {t.category}
                            {t.description && (
                              <span className="normal-case italic border-l pl-2 border-slate-200 truncate max-w-[180px]">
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
                          <span className="text-sm font-medium text-[#F0F2FA]">Studio</span>
                        )}
                      </TableCell>
                      <TableCell
                        className={cn(
                          "font-semibold tabular-nums text-right px-6",
                          t.type === "income" ? "text-green-600" : ""
                        )}
                      >
                        {t.type === "income" ? "+" : "−"}₹{t.amount.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-center text-xs text-slate-500">
                        {new Date(t.date).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                        })}
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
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
          }
          mobile={
            <div className="space-y-3">
              {sortedTransactions.length === 0 ? (
                <p className="text-center text-slate-400 py-16">No transactions for this month.</p>
              ) : (
                sortedTransactions.map((t) => (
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
                              "font-semibold",
                              t.type === "income" ? "text-green-600" : "text-zinc-800"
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
