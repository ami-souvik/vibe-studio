"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Quotation, Project } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/core";
import { ArrowLeft, Printer, Download, Mail, Calendar, FileText, BadgeCheck } from "lucide-react";

export default function QuotationDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const [quotation, setQuotation] = useState<Quotation | null>(null);
    const [project, setProject] = useState<Project | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch(`/api/quotation`); // We'll assume a generic call returns it if we search by ID, but for now we'll fetch all and filter or add a specific route
                const data = await res.json();
                const q = data.find((item: any) => item.id === id);
                setQuotation(q);

                if (q) {
                    const pRes = await fetch(`/api/projects/${q.projectId}`);
                    const pData = await pRes.json();
                    setProject(pData);
                }
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    if (loading) return <div className="p-20 text-center animate-pulse font-serif">Loading document...</div>;
    if (!quotation) return <div className="p-20 text-center">Estimation document not found.</div>;

    const groupedItems = quotation.lineItems.reduce((acc, item) => {
        if (!acc[item.roomName]) acc[item.roomName] = [];
        acc[item.roomName].push(item);
        return acc;
    }, {} as Record<string, any[]>);

    return (
        <div className="max-w-5xl mx-auto space-y-8 pb-32">
            <div className="flex justify-between items-center no-print">
                <Button variant="ghost" className="rounded-none gap-2 text-slate-400 hover:text-slate-900" onClick={() => router.back()}>
                    <ArrowLeft className="w-4 h-4" /> Back to Project
                </Button>
                <div className="flex gap-2">
                    <Button variant="outline" className="rounded-none border-slate-900 border-2 font-bold uppercase gap-2" onClick={() => window.print()}>
                        <Printer className="w-4 h-4" /> Print PDF
                    </Button>
                    <Button className="rounded-none bg-slate-900 text-white font-bold uppercase gap-2">
                        <Mail className="w-4 h-4" /> Send to Client
                    </Button>
                </div>
            </div>

            {/* QUOTATION DOCUMENT - NEWS STYLE */}
            <Card className="rounded-none border-4 border-slate-900 shadow-2xl bg-white overflow-hidden print:border-none print:shadow-none">
                <CardContent className="p-12 space-y-12">
                    <div className="flex justify-between items-start border-b-2 border-slate-900 pb-8">
                        <div className="space-y-4">
                            <h2 className="text-3xl font-black font-serif tracking-tighter uppercase leading-none">REFLECT YOUR VIBE</h2>
                            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400">Interior Execution & Design Studio</p>
                        </div>
                        <div className="text-right space-y-1">
                            <div className="bg-slate-900 text-white inline-block px-4 py-1 text-xs font-bold uppercase tracking-widest mb-2">QUOTATION</div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase">Document ID: <span className="text-slate-900">#E-{quotation.id.slice(-6).toUpperCase()}</span></p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase">Date: <span className="text-slate-900">{new Date(quotation.createdAt).toLocaleDateString()}</span></p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-12">
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">Client Details</p>
                            <h3 className="text-xl font-bold font-serif">{project?.name}</h3>
                            <p className="text-sm text-slate-500 mt-1 leading-relaxed">Project Code: {project?.id.slice(-12)}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">Validity</p>
                            <p className="text-sm font-bold text-slate-900">Until {new Date(quotation.validUntil).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                        </div>
                    </div>

                    {/* Groups */}
                    <div className="space-y-12">
                        {Object.entries(groupedItems).map(([room, items]) => (
                            <div key={room} className="space-y-4">
                                <div className="border-y-2 border-slate-900 py-2 flex justify-between items-center">
                                    <h4 className="text-sm font-bold uppercase tracking-[0.4em] text-slate-900">{room}</h4>
                                    <BadgeCheck className="w-5 h-5 text-slate-200" />
                                </div>
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-100">
                                            <th className="py-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">Item Description</th>
                                            <th className="py-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">Size/Spec</th>
                                            <th className="py-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">Quantity</th>
                                            <th className="py-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 text-right">Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {items.map((item, idx) => (
                                            <tr key={idx}>
                                                <td className="py-4">
                                                    <p className="font-bold text-slate-900">{item.item}</p>
                                                    <p className="text-[10px] uppercase text-slate-400 font-bold mt-1 tracking-tight">{item.details}</p>
                                                </td>
                                                <td className="py-4 text-xs font-mono">{item.size || "-"}</td>
                                                <td className="py-4 text-sm font-bold text-center w-24">x{item.quantity}</td>
                                                <td className="py-4 text-sm font-bold text-right font-mono">Rs. {Number(item.amount).toLocaleString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ))}
                    </div>

                    {/* Summary Footer */}
                    <div className="flex justify-end pt-12">
                        <div className="w-96 space-y-3">
                            <div className="flex justify-between text-sm font-bold border-b border-slate-100 pb-2">
                                <span className="text-slate-400 uppercase tracking-widest text-[10px]">Gross Estimation</span>
                                <span className="font-mono">Rs. {quotation.total.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-sm font-bold border-b border-slate-100 pb-2">
                                <span className="text-slate-400 uppercase tracking-widest text-[10px]">Adjusted Discount (-)</span>
                                <span className="font-mono text-slate-600">Rs. {quotation.discount.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between py-6 bg-slate-900 px-6 text-white items-center">
                                <span className="text-sm font-bold uppercase tracking-[0.2em] opacity-60">Final Price</span>
                                <span className="text-3xl font-black font-serif tracking-tighter">Rs. {quotation.finalPrice.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>

                    <div className="pt-20 border-t border-slate-100 text-[10px] text-slate-400 text-center font-bold uppercase tracking-widest leading-relaxed">
                        <p>This is a computer generated summary. Final bill generated post measurements.</p>
                        <p>Generated via Reflect Your Vibe OS • vibe-studio-2024</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
