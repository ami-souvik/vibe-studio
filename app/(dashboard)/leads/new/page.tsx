"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { leadSchema } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, Input, Select, Textarea } from "@/components/ui/core";
import { Label } from "@/components/ui/label";
import { Loader2, Plus, User, Phone, Mail, MapPin, DollarSign, Home, Calendar } from "lucide-react";

export default function LeadCreationPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(leadSchema),
        defaultValues: {
            source: "facebook_ads",
            status: "new",
            property_type: "flat",
            bhk: "2",
        },
    });

    const onSubmit = async (data: any) => {
        setLoading(true);
        try {
            const res = await fetch("/api/leads", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (res.ok) {
                const lead = await res.json();
                router.push(`/leads/${lead.id}`);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-32">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">Add New Lead</h1>
                <p className="text-slate-500 mt-1">Capture customer information to start your IDOS pipeline.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Main Info */}
                <Card className="lg:col-span-2">
                    <CardHeader className="flex flex-row items-center gap-2 text-primary">
                        <User className="w-5 h-5" />
                        <CardTitle className="text-lg">Contact Information</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label>Full Name</Label>
                            <div className="relative">
                                <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                <Input {...register("name")} placeholder="e.g. Rahul Sharma" className="pl-10" required />
                            </div>
                            {errors.name && <p className="text-xs text-red-500 font-bold">{errors.name.message as string}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label>Phone Number</Label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                <Input {...register("phone")} placeholder="+91 98765 43210" className="pl-10" required />
                            </div>
                            {errors.phone && <p className="text-xs text-red-500 font-bold">{errors.phone.message as string}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label>Email (Optional)</Label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                <Input {...register("email")} placeholder="rahul@example.com" className="pl-10" />
                            </div>
                            {errors.email && <p className="text-xs text-red-500 font-bold">{errors.email.message as string}</p>}
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Source</Label>
                                <Select {...register("source")}>
                                    <option value="facebook_ads">Facebook Ads</option>
                                    <option value="whatsapp">WhatsApp</option>
                                    <option value="referral">Referral</option>
                                    <option value="other">Other</option>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Status</Label>
                                <Select {...register("status")}>
                                    <option value="new">New</option>
                                    <option value="contacted">Contacted</option>
                                    <option value="qualified">Qualified</option>
                                    <option value="converted">Converted</option>
                                    <option value="lost">Lost</option>
                                </Select>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Qualification Details */}
                <Card>
                    <CardHeader className="flex flex-row items-center gap-2 text-primary">
                        <Plus className="w-5 h-5" />
                        <CardTitle className="text-lg">Qualification Fields</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label>Budget Range</Label>
                            <div className="relative">
                                <DollarSign className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                <Input {...register("budget_range")} placeholder="e.g. $10,000 - $15,000" className="pl-10" />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Property Type</Label>
                                <Select {...register("property_type")}>
                                    <option value="flat">Flat</option>
                                    <option value="house">House</option>
                                    <option value="office">Office</option>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>BHK</Label>
                                <Input {...register("bhk")} placeholder="e.g. 2.5" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Location</Label>
                            <div className="relative">
                                <MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                <Input {...register("location")} placeholder="e.g. Worli, Mumbai" className="pl-10" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Meta Fields */}
                <Card>
                    <CardHeader className="flex flex-row items-center gap-2 text-primary">
                        <Calendar className="w-5 h-5" />
                        <CardTitle className="text-lg">Notes & Timeline</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label>Additional Notes</Label>
                            <Textarea {...register("notes")} placeholder="Enter any lead specifics here..." className="h-[143px] py-3 shadow-none bg-slate-50/10 focus:bg-white transition-all" />
                        </div>
                        <div className="space-y-2">
                            <Label>Next Follow-up</Label>
                            <Input type="date" {...register("next_follow_up")} className="bg-slate-50 border-slate-100" />
                        </div>
                    </CardContent>
                </Card>

                <div className="lg:col-span-2 flex gap-4 mt-4">
                    <Button type="button" variant="outline" className="flex-1" onClick={() => router.back()}>Cancel</Button>
                    <Button type="submit" disabled={loading} className="flex-1 shadow-2xl shadow-primary/30">
                        {loading ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Plus className="w-5 h-5 mr-2" />}
                        Finalize & Categorize Lead
                    </Button>
                </div>
            </form>
        </div>
    );
}
