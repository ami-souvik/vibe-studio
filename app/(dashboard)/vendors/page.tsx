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
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/core";
import { Vendor } from "@/types";
import { Plus, Phone, Search, Trash, User, Mail, MapPin, Tag, Edit2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { PageContainer } from "@/components/dashboard/page-container";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { MobileCard } from "@/components/dashboard/mobile-card";
import { ResponsiveView } from "@/components/dashboard/responsive-view";
import { VendorDialog } from "@/components/vendors/vendor-dialog";
import { useSession } from "next-auth/react";
import { EmptyTable } from "@/components/layout/empty-table";

export default function VendorsPage() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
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
    "Electrical",
    "Plumbing",
    "Paint",
    "Glass",
    "Other",
  ];

  useEffect(() => {
    const fetchVendors = async () => {
      try {
        const query = new URLSearchParams();
        if (search) query.set("search", search);
        if (categoryFilter !== "all") query.set("category", categoryFilter);

        const res = await fetch(`/api/vendors?${query.toString()}`);
        const data = await res.json();
        setVendors(data);
        setLoading(false);
      } catch (e) {
        console.error(e);
        toast.error("Failed to load vendors");
      }
    };
    fetchVendors();
  }, [search, categoryFilter]);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this vendor?")) return;
    try {
      const res = await fetch(`/api/vendors/${id}`, { method: "DELETE" });
      if (res.ok) {
        setVendors(vendors.filter((v) => v.id !== id));
        toast.success("Vendor deleted");
      } else {
        toast.error("Failed to delete vendor");
      }
    } catch (e) {
      console.error(e);
      toast.error("Internal delete error");
    }
  };

  return (
    <PageContainer>
      <PageHeader
        title="Vendor Management"
        description="Manage your suppliers and procurement contacts."
        actions={
          isAdmin && (
            <>
              <Button onClick={() => setIsCreateDialogOpen(true)} className="rounded-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Vendor
              </Button>
              <VendorDialog
                open={isCreateDialogOpen}
                onOpenChange={setIsCreateDialogOpen}
                onSuccess={(newVendor) => setVendors([newVendor, ...vendors])}
              />
            </>
          )
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="relative col-span-1 md:col-span-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search vendors..."
            className="pl-10 h-10 rounded-xl"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={categoryFilter} onValueChange={(val) => setCategoryFilter(val)}>
          <SelectTrigger className="h-10 rounded-xl">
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
          Loading vendors...
        </div>
      ) : vendors.length === 0 ? (
        <EmptyTable label="Vendors" onAction={() => setIsCreateDialogOpen(true)} />
      ) : (
        <ResponsiveView
          desktop={
            <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
              <Table>
                <TableHeader className="bg-slate-50/50 border-b border-slate-100">
                  <TableRow>
                    <TableHead className="font-bold py-4 px-6 text-zinc-900">
                      Vendor Details
                    </TableHead>
                    <TableHead className="font-bold text-zinc-900">Contact Person</TableHead>
                    <TableHead className="font-bold text-zinc-900">Contact Info</TableHead>
                    <TableHead className="font-bold text-zinc-900">Category</TableHead>
                    <TableHead className="font-bold text-zinc-900">GST Number</TableHead>
                    {isAdmin && (
                      <TableHead className="text-right pr-6 font-bold text-zinc-900">
                        Actions
                      </TableHead>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vendors.map((vendor) => (
                    <TableRow
                      key={vendor.id}
                      className="group hover:bg-slate-50/50 transition-colors"
                    >
                      <TableCell className="px-6 py-5">
                        <div className="font-bold text-zinc-900">{vendor.name}</div>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mt-1">
                          <MapPin className="h-3 w-3" />
                          {vendor.address || "No address provided"}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-slate-50 flex items-center justify-center text-[10px] font-bold text-slate-400 border border-slate-100">
                            <User className="h-3.5 w-3.5" />
                          </div>
                          <span className="text-sm font-medium text-zinc-600">
                            {vendor.contactPerson}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 text-sm text-zinc-600 font-medium">
                            <Phone className="h-3 w-3 text-slate-300" />
                            {vendor.phone}
                          </div>
                          {vendor.email && (
                            <div className="flex items-center gap-2 text-xs text-slate-400">
                              <Mail className="h-3 w-3" />
                              {vendor.email}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          label={vendor.category}
                          variant="zinc"
                          className="bg-slate-50 border-none"
                        />
                      </TableCell>
                      <TableCell>
                        <span className="text-xs font-mono font-bold text-slate-400">
                          {vendor.gstNumber || "N/A"}
                        </span>
                      </TableCell>
                      {isAdmin && (
                        <TableCell className="text-right pr-6">
                          <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                            <VendorDialog
                              vendor={vendor}
                              onSuccess={(updated) =>
                                setVendors(vendors.map((v) => (v.id === updated.id ? updated : v)))
                              }
                              trigger={
                                <Button
                                  variant="ghost"
                                  size="icon-sm"
                                  className="text-slate-300 hover:text-zinc-900 rounded-full"
                                  title="Edit Vendor"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </Button>
                              }
                            />
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-full"
                              onClick={(e) => handleDelete(vendor.id, e)}
                              title="Delete Vendor"
                            >
                              <Trash className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          }
          mobile={vendors.map((vendor) => (
            <MobileCard
              key={vendor.id}
              title={vendor.name}
              subtitle={vendor.contactPerson}
              headerIcon={<Tag className="h-5 w-5 text-slate-400" />}
              status={<StatusBadge label={vendor.category} variant="zinc" />}
              details={[
                { label: "Phone", value: vendor.phone },
                { label: "GST", value: vendor.gstNumber || "N/A" },
              ]}
              actions={
                isAdmin && (
                  <div className="flex gap-2">
                    <VendorDialog
                      vendor={vendor}
                      onSuccess={(updated) =>
                        setVendors(vendors.map((v) => (v.id === updated.id ? updated : v)))
                      }
                      trigger={
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="h-8 w-8 text-slate-300 rounded-full"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                      }
                    />
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="h-8 w-8 text-slate-300 rounded-full"
                      onClick={(e) => handleDelete(vendor.id, e)}
                    >
                      <Trash className="w-4 h-4" />
                    </Button>
                  </div>
                )
              }
            />
          ))}
        />
      )}
    </PageContainer>
  );
}
