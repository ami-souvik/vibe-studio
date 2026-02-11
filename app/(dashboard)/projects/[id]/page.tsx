import { getProjectById } from '@/lib/actions/project-actions';
import { getProjectQuotations } from '@/lib/actions/quotation-actions';
import { getProjectVendors } from '@/lib/actions/project-vendor-actions';
import { getVendors } from '@/lib/actions/vendor-actions';
import { QuotationEditor } from '@/components/quotations/quotation-editor';
import QuotationList from '@/components/quotations/quotation-list';
import { ProjectVendorList } from '@/components/projects/project-vendor-list';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/core';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { DeleteProjectButton } from '@/components/projects/delete-project-button';

export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const project = await getProjectById(id);
    const quotations = await getProjectQuotations(id);
    const projectVendors = await getProjectVendors(id);
    const allVendors = await getVendors();

    if (!project) {
        return <div>Project not found</div>;
    }

    // Calculate Simple Financials
    const approvedCustomerTotal = quotations
        .filter(q => q.type === 'CUSTOMER' && q.status === 'APPROVED')
        .reduce((sum, q) => sum + q.totalAmount, 0);

    const approvedVendorTotal = quotations
        .filter(q => q.type === 'VENDOR' && q.status === 'APPROVED')
        .reduce((sum, q) => sum + q.totalAmount, 0);

    const estimatedMargin = approvedCustomerTotal - approvedVendorTotal;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl md:text-3xl font-bold tracking-tight text-gray-900">{project.name}</h1>
                    <p className="text-xs md:text-base text-gray-500 mt-1">Client: {project.clientName} | Status: <span className="font-medium text-black">{project.status}</span></p>
                </div>
                <div className="flex space-x-2">
                    <Link href="/projects">
                        <Button variant="outline">Back to Projects</Button>
                    </Link>
                    <DeleteProjectButton projectId={id} projectName={project.name} />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Main Content (Left 2/3) */}
                <div className="lg:col-span-2 space-y-8">

                    {/* Financial Overview Card */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <Card className="bg-blue-50 border-blue-100 shadow-sm">
                            <CardContent className="p-4">
                                <div className="text-sm font-medium text-blue-600">Customer Approved</div>
                                <div className="text-2xl font-bold text-blue-900 mt-1">₹{approvedCustomerTotal.toLocaleString()}</div>
                            </CardContent>
                        </Card>
                        <Card className="bg-orange-50 border-orange-100 shadow-sm">
                            <CardContent className="p-4">
                                <div className="text-sm font-medium text-orange-600">Vendor Cost</div>
                                <div className="text-2xl font-bold text-orange-900 mt-1">₹{approvedVendorTotal.toLocaleString()}</div>
                            </CardContent>
                        </Card>
                        <Card className={`shadow-sm border ${estimatedMargin >= 0 ? 'bg-green-50 border-green-100' : 'bg-red-50 border-red-100'}`}>
                            <CardContent className="p-4">
                                <div className={`text-sm font-medium ${estimatedMargin >= 0 ? 'text-green-600' : 'text-red-600'}`}>Net Margin</div>
                                <div className={`text-2xl font-bold mt-1 ${estimatedMargin >= 0 ? 'text-green-900' : 'text-red-900'}`}>₹{estimatedMargin.toLocaleString()}</div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Quotations Section */}
                    <section className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                                <h2 className="text-xl font-semibold text-gray-800">Quotations</h2>
                                <span className="bg-gray-100 text-gray-600 py-0.5 px-2.5 rounded-full text-xs font-medium">
                                    {quotations.length}
                                </span>
                            </div>
                            <Link href={`/projects/${id}/quotations/create`}>
                                <Button size="sm" className="h-8">
                                    <Plus className="h-4 w-4 mr-2" /> Create New
                                </Button>
                            </Link>
                        </div>
                        <QuotationList projectId={id} />
                    </section>

                    {/* Vendors Section */}
                    <section className="space-y-4 pt-4 border-t">
                        <ProjectVendorList
                            projectId={id}
                            projectVendors={projectVendors}
                            allVendors={allVendors}
                        />
                    </section>
                </div>

                {/* Sidebar (Right 1/3) */}
                <div className="lg:col-span-1 space-y-6">
                    {/* Project Meta */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Project Details</CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm space-y-3">
                            <div className="flex justify-between border-b pb-2">
                                <span className="text-gray-500">Budget</span>
                                <span className="font-medium">₹{project.budget.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between border-b pb-2">
                                <span className="text-gray-500">Created</span>
                                <span className="font-medium">{new Date(project.createdAt).toLocaleDateString()}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Lead Source</span>
                                <span className="font-medium">{(project as any).source || 'N/A'}</span>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
