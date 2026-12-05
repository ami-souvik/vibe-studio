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
import { Vendor } from "@/types";
import { Plus, Phone, Search, Trash, User, Mail, MapPin, Tag, Edit2 } from "lucide-react";
import { toast } from "sonner";
import { VendorDialog } from "@/components/vendors/vendor-dialog";
import { useSession } from "@/lib/auth/auth-client";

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
    <PageLayout
      title="Vendor Management"
      description="Manage your suppliers and procurement contacts."
      actions={
        isAdmin && (
          <>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="size-4" />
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
    >
      <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-4">
        <div className="col-span-1 md:col-span-2">
          <Input
            prefix={<Search className="h-4 w-4" />}
            placeholder="Search vendors..."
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
      ) : vendors.length === 0 ? (
        <EmptyState
          icon={<Tag className="h-6 w-6" />}
          title="No vendors found"
          description="Add suppliers and procurement contacts to manage vendor quotes and orders."
          action={
            isAdmin ? (
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="h-4 w-4" />
                Add Vendor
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
                    <TableHead className="pl-6">Vendor Details</TableHead>
                    <TableHead>Contact Person</TableHead>
                    <TableHead>Contact Info</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>GST Number</TableHead>
                    {isAdmin && (
                      <TableHead align="right" className="pr-6">
                        Actions
                      </TableHead>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vendors.map((vendor) => (
                    <TableRow key={vendor.id} className="group">
                      <TableCell className="px-6 py-4">
                        <div className="font-semibold text-[#101010]">{vendor.name}</div>
                        <div className="mt-1 flex items-center gap-1.5 text-xs text-[#616161]">
                          <MapPin className="h-3 w-3 shrink-0" />
                          {vendor.address || "No address provided"}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="flex h-7 w-7 items-center justify-center rounded-full border border-black/8 bg-[#f2f2f2] text-xs font-semibold text-[#616161]">
                            <User className="h-3.5 w-3.5" />
                          </div>
                          <span className="text-sm font-medium text-[#101010]">
                            {vendor.contactPerson}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 text-sm font-medium text-[#101010]">
                            <Phone className="h-3 w-3 text-[#616161]" />
                            {vendor.phone}
                          </div>
                          {vendor.email && (
                            <div className="flex items-center gap-2 text-xs text-[#616161]">
                              <Mail className="h-3 w-3" />
                              {vendor.email}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge label={vendor.category} variant="zinc" dot={false} />
                      </TableCell>
                      <TableCell>
                        <span className="font-mono text-xs font-medium text-[#616161]">
                          {vendor.gstNumber || "N/A"}
                        </span>
                      </TableCell>
                      {isAdmin && (
                        <TableCell align="right" className="pr-6">
                          <div className="flex justify-end gap-1.5 opacity-0 transition-opacity group-hover:opacity-100">
                            <VendorDialog
                              vendor={vendor}
                              onSuccess={(updated) =>
                                setVendors(vendors.map((v) => (v.id === updated.id ? updated : v)))
                              }
                              trigger={
                                <Button variant="subtle" size="sm" title="Edit Vendor">
                                  <Edit2 className="h-3.5 w-3.5" />
                                </Button>
                              }
                            />
                            <Button
                              variant="danger-soft"
                              size="sm"
                              onClick={(e) => handleDelete(vendor.id, e)}
                              title="Delete Vendor"
                            >
                              <Trash className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableCard>
          }
          mobile={vendors.map((vendor) => (
            <MobileCard
              key={vendor.id}
              title={vendor.name}
              subtitle={vendor.contactPerson}
              headerIcon={<Tag className="h-5 w-5 text-[#616161]" />}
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
                        <Button variant="subtle" size="sm" aria-label="Edit vendor">
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                      }
                    />
                    <Button
                      variant="danger-soft"
                      size="sm"
                      aria-label="Delete vendor"
                      onClick={(e) => handleDelete(vendor.id, e)}
                    >
                      <Trash className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )
              }
            />
          ))}
        />
      )}
    </PageLayout>
  );
}
