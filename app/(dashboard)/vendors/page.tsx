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
import { Vendor } from "@/types";
import { Plus, Phone, Search, Trash, User, Mail, MapPin, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { VendorDialog } from "@/components/vendors/vendor-dialog";
import { useSession } from "next-auth/react";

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

  const handleDelete = async (id: string) => {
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
    <div className="space-y-6">
      <PageHeader
        title="Vendor Management"
        description="Manage your suppliers and procurement contacts."
        actions={
          isAdmin && (
            <>
              <Button onClick={() => setIsCreateDialogOpen(true)}>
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative col-span-1 md:col-span-2">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by vendor name or contact person..."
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
          Loading vendors...
        </div>
      ) : vendors.length === 0 ? (
        <div className="py-20 text-center text-slate-400 border-2 border-dashed rounded-xl font-medium uppercase tracking-widest text-[10px]">
          No vendors found
        </div>
      ) : (
        <div className="border rounded-xl bg-card/50 shadow-sm overflow-hidden overflow-x-auto">
          <Table>
            <TableHeader className="bg-card border-b">
              <TableRow>
                <TableHead className="font-bold py-4">Vendor Details</TableHead>
                <TableHead className="font-bold">Contact Person</TableHead>
                <TableHead className="font-bold">Contact Info</TableHead>
                <TableHead className="font-bold">Category</TableHead>
                <TableHead className="font-bold">GST Number</TableHead>
                {isAdmin && <TableHead className="text-right pr-6 font-bold">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {vendors.map((vendor) => (
                <TableRow key={vendor.id} className="group hover:bg-slate-50/5 transition-colors">
                  <TableCell>
                    <div className="font-bold">{vendor.name}</div>
                    <div className="flex items-center gap-1 text-[10px] text-slate-400 italic">
                      <MapPin className="h-2.5 w-2.5" />
                      {vendor.address || "No address provided"}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-slate-400" />
                      <span className="text-sm font-medium">{vendor.contactPerson}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="h-3 w-3 text-slate-400" />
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
                    <Badge
                      variant="outline"
                      className="border-slate-900 bg-white rounded-none text-[10px] uppercase font-black tracking-widest flex items-center gap-1 w-fit"
                    >
                      <Tag className="h-2.5 w-2.5" />
                      {vendor.category}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs font-mono text-slate-500">
                      {vendor.gstNumber || "N/A"}
                    </span>
                  </TableCell>
                  {isAdmin && (
                    <TableCell className="text-right pr-6">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <VendorDialog
                          vendor={vendor}
                          onSuccess={(updated) =>
                            setVendors(vendors.map((v) => (v.id === updated.id ? updated : v)))
                          }
                          trigger={
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="text-indigo-600 bg-indigo-50"
                              title="Edit Vendor"
                            >
                              <Plus className="w-4 h-4 rotate-45" />
                            </Button>
                          }
                        />
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-slate-400 hover:text-red-600 hover:bg-red-50"
                          onClick={() => handleDelete(vendor.id)}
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
      )}
    </div>
  );
}
