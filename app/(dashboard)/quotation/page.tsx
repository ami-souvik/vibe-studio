"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Quotation } from "@/types";
import { Plus } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default function QuotationPage() {
    const [quotations, setQuotations] = useState<Quotation[]>([]);
    const [loading, setLoading] = useState(true);

    // In a real app we'd fetch all quotations or pass projectId. For MVP we will just show empty or mock
    useEffect(() => {
        // Example: fetch(`/api/quotation?projectId=xyz`)
        // We just set empty for the generic page
        setLoading(false);
    }, []);

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">Quotations</h2>
                <Button asChild>
                    <Link href="/quotation/new">
                        <Plus className="w-4 h-4 mr-2" />
                        Create Quotation
                    </Link>
                </Button>
            </div>

            <div className="border rounded-xl bg-card/50 overflow-hidden">
                <Table>
                    <TableHeader className="bg-card">
                        <TableRow>
                            <TableHead>Project ID</TableHead>
                            <TableHead>Version</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Total ($)</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow><TableCell colSpan={5} className="text-center">Loading...</TableCell></TableRow>
                        ) : quotations.length === 0 ? (
                            <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground">Select a project to view quotations.</TableCell></TableRow>
                        ) : (
                            quotations.map(quote => (
                                <TableRow key={quote.id}>
                                    <TableCell className="font-medium">{quote.projectId}</TableCell>
                                    <TableCell>v{quote.version}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline">{quote.status}</Badge>
                                    </TableCell>
                                    <TableCell>${quote.total.toLocaleString()}</TableCell>
                                    <TableCell>
                                        <Button variant="ghost" size="sm">View</Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
