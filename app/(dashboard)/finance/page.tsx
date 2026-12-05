"use client";

import { useEffect, useState, useMemo } from "react";
import {
  Button,
  EmptyState,
  KpiCard,
  KpiGrid,
  MobileCard,
  PageLayout,
  ResponsiveView,
  Skeleton,
  StatusBadge,
  Table,
  TableBody,
  TableCard,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from "@polaris-frame/ui";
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

import { TransactionDialog } from "@/components/finance/transaction-dialog";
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
      <KpiGrid columns={4} className="mb-6">
        <KpiCard label="Opening Balance" value={`₹${stats.startBalance.toLocaleString()}`} />
        <KpiCard
          label="Income"
          value={<span className="text-[#136835]">₹{stats.income.toLocaleString()}</span>}
          icon={<TrendingUp className="h-4 w-4 text-[#136835]" />}
        />
        <KpiCard
          label="Expenses"
          value={<span className="text-[#b91c1c]">₹{stats.expense.toLocaleString()}</span>}
          icon={<TrendingDown className="h-4 w-4 text-[#b91c1c]" />}
        />
        <KpiCard
          label="Net Balance"
          value={`₹${stats.balance.toLocaleString()}`}
          icon={<Wallet className="h-4 w-4 text-[#101010]" />}
          delta={stats.income - stats.expense >= 0 ? "Net positive" : "Net negative"}
          deltaTone={stats.income - stats.expense >= 0 ? "positive" : "negative"}
        />
      </KpiGrid>

      {/* Month Selector */}
      <div className="mb-4 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <Button
            variant="subtle"
            size="sm"
            onClick={() => handleMonthChange(-1)}
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="min-w-[140px] text-center text-sm font-semibold text-[#101010]">
            {selectedMonth.toLocaleString("default", { month: "long", year: "numeric" })}
          </span>
          <Button
            variant="subtle"
            size="sm"
            onClick={() => handleMonthChange(1)}
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex gap-3 text-xs font-medium text-[#616161]">
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-[#136835]" />
            Income
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-[#b91c1c]" />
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
            <TableCard>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="px-6">Description</TableHead>
                    <TableHead>Project</TableHead>
                    <TableHead align="right" className="px-6">
                      Amount
                    </TableHead>
                    <TableHead align="center">Date</TableHead>
                    <TableHead align="right" className="pr-6">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedTransactions.length === 0 ? (
                    <TableEmpty
                      colSpan={5}
                      title="No transactions for this month."
                      description="Add an income or expense entry to track monthly cashflow."
                    />
                  ) : (
                    sortedTransactions.map((t) => (
                      <TableRow
                        key={t.id}
                        clickable
                        className="group"
                        onClick={(e) => handleEdit(t, e)}
                      >
                        <TableCell className="px-6 py-4">
                          <div className="flex flex-col gap-0.5">
                            <span className="font-semibold text-[#101010] transition-colors group-hover:text-[#0f7b4b]">
                              {t.subCategory}
                            </span>
                            <span className="mt-0.5 flex items-center gap-2 font-mono text-xs text-[#616161]">
                              {t.category}
                              {t.description && (
                                <span className="max-w-[180px] truncate border-l border-black/10 pl-2 font-sans not-italic text-[#616161]">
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
                            <span className="text-sm font-medium text-[#616161]">Studio</span>
                          )}
                        </TableCell>
                        <TableCell
                          numeric
                          align="right"
                          className={cn(
                            "px-6 font-semibold",
                            t.type === "income" ? "text-[#136835]" : "text-[#101010]"
                          )}
                        >
                          {t.type === "income" ? "+" : "−"}₹{t.amount.toLocaleString()}
                        </TableCell>
                        <TableCell align="center" muted className="text-xs">
                          {new Date(t.date).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                          })}
                        </TableCell>
                        <TableCell align="right" className="pr-6">
                          <Button
                            variant="danger-soft"
                            size="sm"
                            aria-label="Delete transaction"
                            className="opacity-0 transition-opacity group-hover:opacity-100"
                            onClick={(e) => handleDelete(t.id, e)}
                          >
                            <Trash className="h-3.5 w-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableCard>
          }
          mobile={
            <div className="space-y-3">
              {sortedTransactions.length === 0 ? (
                <EmptyState
                  icon={<Wallet className="h-6 w-6" />}
                  title="No transactions for this month."
                  description="Add an income or expense entry to track monthly cashflow."
                />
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
                              t.type === "income" ? "text-[#136835]" : "text-[#101010]"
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
