"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, Input, Select } from "@/components/ui/core";
import { Project } from "@/types";
import { Label } from "@/components/ui/label";
import { CreditCard, DollarSign, Calendar, FileCheck, CheckCircle2, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

import { PageHeader } from "@/components/dashboard/page-header";

export default function NewPaymentPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const projectId = searchParams.get("projectId") || "";
    const paymentId = searchParams.get("id");
    const [projects, setProjects] = useState<Project[]>([]);
    const [selectedProjectId, setSelectedProjectId] = useState(projectId);
    const [loading, setLoading] = useState(false);
    const [milestone, setMilestone] = useState("10%");
    const [amount, setAmount] = useState(50000);
    const [status, setStatus] = useState("paid");

    useEffect(() => {
        fetch("/api/projects").then(res => res.json()).then(data => setProjects(data));

        if (paymentId) {
            fetch(`/api/payments/${paymentId}`)
                .then(res => res.json())
                .then(data => {
                    setSelectedProjectId(data.projectId);
                    setMilestone(data.milestone);
                    setAmount(data.amount);
                    setStatus(data.status);
                });
        }
    }, [paymentId]);

    const savePayment = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const url = paymentId ? `/api/payments/${paymentId}` : "/api/payments";
            const method = paymentId ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    projectId: selectedProjectId,
                    milestone,
                    amount,
                    status,
                    recordedAt: new Date().toISOString()
                }),
            });
            if (res.ok) {
                router.push("/payments");
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const headerActions = (
        <div className="flex gap-3">
            <Button variant="outline" className="rounded-none border-2 border-slate-900 font-bold uppercase px-6" onClick={() => router.back()}>
                Cancel
            </Button>
            <Button onClick={savePayment} disabled={loading} className="rounded-none bg-slate-900 text-white font-bold uppercase px-8 hover:bg-slate-800">
                {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <DollarSign className="w-4 h-4 mr-2" />}
                {paymentId ? 'Update Payment' : 'Record Payment'}
            </Button>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-32">
            <PageHeader
                title={paymentId ? 'Edit Ledger Entry' : 'New Ledger Entry'}
                description="Manage transaction history and project receivables."
                actions={headerActions}
            >
                <div className="flex items-center gap-6 text-sm text-slate-500 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span className="font-medium">{new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 uppercase text-[10px] tracking-widest leading-none">Associate Project:</span>
                        <Select
                            value={selectedProjectId}
                            onChange={(e) => setSelectedProjectId(e.target.value)}
                            className="h-8 py-0 px-2 rounded-none border-slate-200 w-64 bg-white"
                        >
                            <option value="">Select Target Project...</option>
                            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </Select>
                    </div>
                </div>
            </PageHeader>


            <form onSubmit={savePayment} className="space-y-6">
                <Card>
                    <CardHeader className="flex flex-row items-center gap-2">
                        <CreditCard className="w-5 h-5 text-primary" />
                        <CardTitle className="text-lg">Payment Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Payment Milestone</Label>
                                <Select value={milestone} onChange={(e) => setMilestone(e.target.value)}>
                                    <option value="10%">10% - Booking</option>
                                    <option value="30%">30% - Project Start</option>
                                    <option value="20%">20% - Material Procured</option>
                                    <option value="20%">20% - Woodwork Complete</option>
                                    <option value="20%">20% - Final Handover</option>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Payment Status</Label>
                                <Select value={status} onChange={(e) => setStatus(e.target.value)}>
                                    <option value="pending">Pending</option>
                                    <option value="paid">Paid</option>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Transaction Amount ($)</Label>
                            <div className="relative">
                                <DollarSign className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 font-bold" />
                                <Input
                                    type="number"
                                    value={amount}
                                    onChange={(e) => setAmount(Number(e.target.value))}
                                    className="pl-9 font-bold text-lg"
                                    required
                                />
                            </div>
                        </div>

                        <div className="pt-4 border-t flex flex-col gap-3">
                            <PaymentAudit label="Project Link" value={selectedProjectId || "None"} icon={<FileCheck className="w-4 h-4" />} />
                            <PaymentAudit label="Calculated Percentage" value={milestone} icon={<DollarSign className="w-4 h-4" />} />
                        </div>
                    </CardContent>
                </Card>

            </form>
        </div>
    );
}


function PaymentAudit({ label, value, icon }: { label: string, value: string, icon: any }) {
    return (
        <div className="flex justify-between items-center text-xs">
            <div className="flex items-center gap-2 text-slate-500 font-bold uppercase tracking-tight">
                {icon} <span>{label}</span>
            </div>
            <Badge variant="secondary" className="font-mono">{value}</Badge>
        </div>
    );
}
