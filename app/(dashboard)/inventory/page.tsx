"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Input,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/core";
import { InventoryItem } from "@/types";
import { Plus, Search, Trash, History, Box, ArrowRightLeft } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { PageContainer } from "@/components/dashboard/page-container";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { MobileCard } from "@/components/dashboard/mobile-card";
import { ResponsiveView } from "@/components/dashboard/responsive-view";
import { InventoryDialog } from "@/components/inventory/inventory-dialog";
import { useSession } from "next-auth/react";
import { EmptyTable } from "@/components/layout/empty-table";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function InventoryPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const { data: session } = useSession();
  const isAdmin = session?.user?.role?.toLowerCase() === "admin";

  const categories = [
    "Plywood",
    "Hardware",
    "Laminates",
    "Adhesives",
    "Electrical",
    "Plumbing",
    "Paint",
    "Glass",
    "Other",
  ];

  useEffect(() => {
    const fetchInventory = async () => {
      try {
        const query = new URLSearchParams();
        if (search) query.set("search", search);
        if (categoryFilter !== "all") query.set("category", categoryFilter);

        const res = await fetch(`/api/inventory?${query.toString()}`);
        const data = await res.json();
        setInventory(data);
        setLoading(false);
      } catch (e) {
        console.error(e);
        toast.error("Failed to load inventory");
      }
    };
    fetchInventory();
  }, [search, categoryFilter]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this item?")) return;
    try {
      const res = await fetch(`/api/inventory/${id}`, { method: "DELETE" });
      if (res.ok) {
        setInventory(inventory.filter((i) => i.id !== id));
        toast.success("Item removed from inventory");
      } else {
        toast.error("Failed to delete item");
      }
    } catch (e) {
      console.error(e);
      toast.error("Internal delete error");
    }
  };

  const getStockStatus = (item: InventoryItem) => {
    if (item.stockLevel <= 0) return { label: "Out of Stock", color: "red" as const };
    if (item.stockLevel <= item.minStockLevel)
      return { label: "Low Stock", color: "yellow" as const };
    return { label: "In Stock", color: "green" as const };
  };

  return (
    <PageContainer>
      <PageHeader
        title="Inventory Tracking"
        description="Monitor stock levels and manage procurement requirements."
        actions={
          isAdmin && (
            <>
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add Item
              </Button>
              <InventoryDialog
                open={isCreateDialogOpen}
                onOpenChange={setIsCreateDialogOpen}
                onSuccess={(newItem) => setInventory([newItem, ...inventory])}
              />
            </>
          )
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="relative col-span-1 md:col-span-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by item name..."
            className="pl-10 h-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={categoryFilter} onValueChange={(val) => setCategoryFilter(val)}>
          <SelectTrigger className="h-10">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="py-20 text-center animate-pulse text-slate-400 font-medium tracking-widest uppercase text-xs">
          Syncing stock data...
        </div>
      ) : inventory.length === 0 ? (
        <EmptyTable label="Inventory" onAction={() => setIsCreateDialogOpen(true)} />
      ) : (
        <ResponsiveView
          desktop={
            <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden">
              <Table>
                <TableHeader className="bg-slate-50/50 border-b">
                  <TableRow>
                    <TableHead className="font-bold pl-6">Item Details</TableHead>
                    <TableHead className="font-bold">Quantity</TableHead>
                    <TableHead className="font-bold">Status</TableHead>
                    <TableHead className="font-bold">Unit Price</TableHead>
                    <TableHead className="font-bold">Last Restock</TableHead>
                    {isAdmin && (
                      <TableHead className="text-right pr-6 font-bold">Actions</TableHead>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {inventory.map((item) => {
                    const status = getStockStatus(item);
                    return (
                      <TableRow
                        key={item.id}
                        className="group hover:bg-slate-50/10 transition-colors"
                      >
                        <TableCell className="pl-6">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center shrink-0 border border-slate-100 text-slate-400">
                              <Box className="h-4 w-4" />
                            </div>
                            <div>
                              <div className="font-bold text-slate-900">{item.name}</div>
                              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">
                                {item.category}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                "text-sm font-bold",
                                item.stockLevel <= item.minStockLevel
                                  ? "text-red-500"
                                  : "text-slate-900"
                              )}
                            >
                              {item.stockLevel}
                            </span>
                            <span className="text-[10px] text-slate-400 font-medium uppercase">
                              {item.unit}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <StatusBadge label={status.label} variant={status.color} />
                        </TableCell>
                        <TableCell>
                          <div className="font-mono text-xs font-bold text-slate-700">
                            ₹{item.unitPrice.toLocaleString()}
                          </div>
                          <div className="text-[9px] text-slate-400">per {item.unit}</div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                            <History className="h-3 w-3" />
                            {new Date(item.updatedAt).toLocaleDateString()}
                          </div>
                        </TableCell>
                        {isAdmin && (
                          <TableCell className="text-right pr-6">
                            <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <InventoryDialog
                                item={item}
                                onSuccess={(updated) =>
                                  setInventory(
                                    inventory.map((i) => (i.id === updated.id ? updated : i))
                                  )
                                }
                                trigger={
                                  <Button
                                    variant="ghost"
                                    size="icon-sm"
                                    className="text-indigo-600 bg-indigo-50 rounded-full"
                                  >
                                    <ArrowRightLeft className="w-4 h-4" />
                                  </Button>
                                }
                              />
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                className="text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-full"
                                onClick={() => handleDelete(item.id)}
                              >
                                <Trash className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        )}
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          }
          mobile={inventory.map((item) => {
            const status = getStockStatus(item);
            return (
              <MobileCard
                key={item.id}
                title={item.name}
                subtitle={item.category}
                headerIcon={<Box className="h-5 w-5 text-slate-400" />}
                status={<StatusBadge label={status.label} variant={status.color} />}
                details={[
                  {
                    label: "In Stock",
                    value: `${item.stockLevel} ${item.unit}`,
                  },
                  { label: "Price", value: `₹${item.unitPrice.toLocaleString()}` },
                  { label: "Min Stock", value: `${item.minStockLevel} ${item.unit}` },
                  { label: "Updated", value: new Date(item.updatedAt).toLocaleDateString() },
                ]}
                actions={
                  isAdmin && (
                    <div className="flex gap-2">
                      <InventoryDialog
                        item={item}
                        onSuccess={(updated) =>
                          setInventory(inventory.map((i) => (i.id === updated.id ? updated : i)))
                        }
                        trigger={
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-xs h-8 px-3 border-indigo-100 text-indigo-600 rounded-full"
                          >
                            Adjust Stock
                          </Button>
                        }
                      />
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="h-8 w-8 text-slate-300 rounded-full"
                        onClick={() => handleDelete(item.id)}
                      >
                        <Trash className="w-4 h-4" />
                      </Button>
                    </div>
                  )
                }
              />
            );
          })}
        />
      )}
    </PageContainer>
  );
}
