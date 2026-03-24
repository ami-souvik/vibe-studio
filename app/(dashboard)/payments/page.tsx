"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Payment } from "@/types";
import { Plus } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default function PaymentsPage() {
    const [payments, setPayments] = useState<Payment[]>([]);
    const [loading, setLoading] = useState(true);

    // MVPs - we'll just mock loading for a second
    useEffect(() => {
        setLoading(false);
    }, []);

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">Payments</h2>
                <Button asChild>
                    <Link href="/payments/new">
                        <Plus className="w-4 h-4 mr-2" />
                        Record Payment
                    </Link>
                </Button>
            </div>

            <div className="border rounded-xl bg-card/50 overflow-hidden">
                <Table>
                    <TableHeader className="bg-card">
                        <TableRow>
                            <TableHead>Project ID</TableHead>
                            <TableHead>Milestone</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow><TableCell colSpan={6} className="text-center">Loading...</TableCell></TableRow>
                        ) : payments.length === 0 ? (
                            <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground">Select a project to view payments.</TableCell></TableRow>
                        ) : (
                            payments.map(payment => (
                                <TableRow key={payment.id}>
                                    <TableCell className="font-medium">{payment.projectId}</TableCell>
                                    <TableCell>{payment.milestone}</TableCell>
                                    <TableCell>${payment.amount.toLocaleString()}</TableCell>
                                    <TableCell>
                                        <Badge variant={payment.status === 'paid' ? 'default' : 'secondary'}>
                                            {payment.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{new Date(payment.recordedAt || "").toLocaleDateString()}</TableCell>
                                    <TableCell>
                                        <Button variant="ghost" size="sm">View Receipt</Button>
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
