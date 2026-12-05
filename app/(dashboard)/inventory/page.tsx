"use client";

import { useEffect, useState } from "react";
import {
  Button,
  EmptyState,
  Input,
  MobileCard,
  PageLayout,
  ResponsiveView,
  Select,
  Skeleton,
  StatusBadge,
  Table,
  TableBody,
  TableCard,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@polaris-frame/ui";
import { InventoryItem } from "@/types";
import { Plus, Search, Trash, History, Box, ArrowRightLeft } from "lucide-react";
import { InventoryDialog } from "@/components/inventory/inventory-dialog";
import { useSession } from "@/lib/auth/auth-client";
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
    <PageLayout
      title="Inventory Tracking"
      description="Monitor stock levels and manage procurement requirements."
      actions={
        isAdmin && (
          <>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="size-4" />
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
    >
      <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="col-span-1 md:col-span-2">
          <Input
            prefix={<Search className="h-4 w-4" />}
            placeholder="Search by item name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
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
        <div className="mt-2 space-y-2">
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      ) : inventory.length === 0 ? (
        <EmptyState
          icon={<Box className="h-6 w-6" />}
          title="No inventory items found"
          description="Monitor material stock levels or add your first inventory item."
          action={
            isAdmin ? (
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="h-4 w-4" />
                Add Item
              </Button>
            ) : undefined
          }
        />
      ) : (
        <ResponsiveView
          desktop={
            <TableCard>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-6">Item Details</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Unit Price</TableHead>
                    <TableHead>Last Restock</TableHead>
                    {isAdmin && (
                      <TableHead align="right" className="pr-6">
                        Actions
                      </TableHead>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {inventory.map((item) => {
                    const status = getStockStatus(item);
                    return (
                      <TableRow key={item.id} className="group">
                        <TableCell className="pl-6">
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-black/8 bg-[#f2f2f2] text-[#616161]">
                              <Box className="h-4 w-4" />
                            </div>
                            <div>
                              <div className="font-semibold text-[#101010]">{item.name}</div>
                              <div className="text-[11px] font-medium uppercase tracking-tight text-[#616161]">
                                {item.category}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                "text-sm font-semibold tabular-nums",
                                item.stockLevel <= item.minStockLevel
                                  ? "text-[#b91c1c]"
                                  : "text-[#101010]"
                              )}
                            >
                              {item.stockLevel}
                            </span>
                            <span className="text-[11px] font-medium uppercase text-[#616161]">
                              {item.unit}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <StatusBadge label={status.label} variant={status.color} />
                        </TableCell>
                        <TableCell>
                          <div className="font-mono text-xs font-semibold text-[#101010]">
                            ₹{item.unitPrice.toLocaleString()}
                          </div>
                          <div className="text-[11px] text-[#616161]">per {item.unit}</div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5 text-xs font-medium text-[#616161]">
                            <History className="h-3.5 w-3.5" />
                            {new Date(item.updatedAt).toLocaleDateString()}
                          </div>
                        </TableCell>
                        {isAdmin && (
                          <TableCell align="right" className="pr-6">
                            <div className="flex justify-end gap-1.5 opacity-0 transition-opacity group-hover:opacity-100">
                              <InventoryDialog
                                item={item}
                                onSuccess={(updated) =>
                                  setInventory(
                                    inventory.map((i) => (i.id === updated.id ? updated : i))
                                  )
                                }
                                trigger={
                                  <Button variant="subtle" size="sm" aria-label="Adjust stock">
                                    <ArrowRightLeft className="h-3.5 w-3.5" />
                                  </Button>
                                }
                              />
                              <Button
                                variant="danger-soft"
                                size="sm"
                                aria-label="Delete item"
                                onClick={() => handleDelete(item.id)}
                              >
                                <Trash className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </TableCell>
                        )}
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableCard>
          }
          mobile={inventory.map((item) => {
            const status = getStockStatus(item);
            return (
              <MobileCard
                key={item.id}
                title={item.name}
                subtitle={item.category}
                headerIcon={<Box className="h-5 w-5 text-[#616161]" />}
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
                          <Button variant="secondary" size="sm">
                            Adjust Stock
                          </Button>
                        }
                      />
                      <Button
                        variant="danger-soft"
                        size="sm"
                        aria-label="Delete item"
                        onClick={() => handleDelete(item.id)}
                      >
                        <Trash className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  )
                }
              />
            );
          })}
        />
      )}
    </PageLayout>
  );
}
