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
import { Input, Select } from "@/components/ui/core";
import { InventoryItem } from "@/types";
import {
  Plus,
  Search,
  Trash,
  AlertTriangle,
  CheckCircle2,
  History,
  Tag,
  Box,
  ArrowRightLeft,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { InventoryDialog } from "@/components/inventory/inventory-dialog";
import { useSession } from "next-auth/react";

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
    if (item.stockLevel <= 0)
      return { label: "Out of Stock", variant: "destructive" as const, icon: AlertTriangle };
    if (item.stockLevel <= item.minStockLevel)
      return { label: "Low Stock", variant: "secondary" as const, icon: AlertTriangle };
    return { label: "In Stock", variant: "default" as const, icon: CheckCircle2 };
  };

  return (
    <div className="space-y-6">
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative col-span-1 md:col-span-2">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by item name..."
            className="pl-10 h-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="h-10"
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </Select>
      </div>

      {loading ? (
        <div className="py-20 text-center animate-pulse text-slate-400 font-medium tracking-widest uppercase text-xs">
          Syncing stock data...
        </div>
      ) : inventory.length === 0 ? (
        <div className="py-20 text-center text-slate-400 border-2 border-dashed rounded-xl font-medium uppercase tracking-widest text-[10px]">
          Empty warehouse
        </div>
      ) : (
        <div className="border rounded-xl bg-card/50 shadow-sm overflow-hidden overflow-x-auto">
          <Table>
            <TableHeader className="bg-card border-b">
              <TableRow>
                <TableHead className="font-bold py-4">Item Details</TableHead>
                <TableHead className="font-bold">Quantity</TableHead>
                <TableHead className="font-bold">Status</TableHead>
                <TableHead className="font-bold">Unit Price</TableHead>
                <TableHead className="font-bold">Last Restock</TableHead>
                {isAdmin && <TableHead className="text-right pr-6 font-bold">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {inventory.map((item) => {
                const status = getStockStatus(item);
                return (
                  <TableRow key={item.id} className="group hover:bg-slate-50/5 transition-colors">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-none bg-primary/10 flex items-center justify-center shrink-0 border border-primary/10 text-primary">
                          <Box className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="font-bold">{item.name}</div>
                          <Badge
                            variant="outline"
                            className="border-slate-200 bg-white rounded-none text-[8px] uppercase font-black tracking-[0.1em] px-1 h-4 flex items-center gap-1 w-fit mt-1"
                          >
                            <Tag className="h-2 w-2" />
                            {item.category}
                          </Badge>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-sm font-bold ${item.stockLevel <= item.minStockLevel ? "text-red-500" : "text-slate-900"}`}
                        >
                          {item.stockLevel}
                        </span>
                        <span className="text-[10px] text-slate-400 uppercase font-medium">
                          {item.unit}
                        </span>
                      </div>
                      <div className="text-[9px] text-slate-400 mt-0.5">
                        Min: {item.minStockLevel} {item.unit}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={status.variant}
                        className="capitalize flex items-center gap-1.5 w-fit rounded-none font-bold text-[9px] tracking-widest px-2 py-0.5"
                      >
                        <status.icon className="h-3 w-3" />
                        {status.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="font-mono text-xs">₹{item.unitPrice.toLocaleString()}</div>
                      <div className="text-[9px] text-slate-400">per {item.unit}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
                          <History className="h-3 w-3 text-slate-400" />
                          {new Date(item.updatedAt).toLocaleDateString()}
                        </div>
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
                                className="text-indigo-600 bg-indigo-50"
                                title="Adjust Stock"
                              >
                                <ArrowRightLeft className="w-4 h-4" />
                              </Button>
                            }
                          />
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="text-slate-400 hover:text-red-600 hover:bg-red-50"
                            onClick={() => handleDelete(item.id)}
                            title="Remove Item"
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
      )}
    </div>
  );
}
