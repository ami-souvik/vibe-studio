import { getProjectQuotations, updateQuotationStatus } from '@/lib/actions/quotation-actions';
import { getTemplateConfig } from '@/lib/actions/template-actions';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/core';
import { PdfDownloadButton } from './pdf-download-button';
import { Quotation, TemplateConfig } from '@/lib/types';

import { QuotationActionsMenu } from './quotation-actions-menu';

export default async function QuotationList({ projectId }: { projectId: string }) {
    const quotations = await getProjectQuotations(projectId);
    const config = await getTemplateConfig();

    if (quotations.length === 0) {
        return (
            <div className="text-gray-500 text-sm text-center py-6 border-b border-gray-100">
                No quotations created yet for this project.
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {quotations.map((quote) => (
                <Card key={quote.id} className={`border-l-4 ${quote.type === 'CUSTOMER' ? 'border-l-blue-500' : 'border-l-orange-500'}`}>
                    <CardHeader className="py-3 px-4 flex-row justify-between items-center bg-gray-50/20">
                        <div className="space-y-0.5">
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded ${quote.type === 'CUSTOMER' ? 'bg-blue-100 text-blue-800' : 'bg-orange-100 text-orange-800'}`}>
                                {quote.type}
                            </span>
                            <div className="text-sm font-medium text-gray-900 ml-2">Version {quote.version}</div>
                        </div>
                        <div className="flex items-center space-x-4">
                            <QuotationActionsMenu projectId={projectId} quotationId={quote.id} />
                            <PdfDownloadButton quotation={quote} config={config} />
                            <div className="text-right">
                                <div className="text-sm font-bold">₹{quote.totalAmount.toLocaleString()}</div>
                                <div className="text-xs text-gray-400">{new Date(quote.createdAt).toLocaleDateString()}</div>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-4 space-y-2">
                        <div className="space-y-3">
                            {/* Handle legacy data with lineItems map to a default section or just render safely */}
                            {(quote.sections || []).map((section, sIdx) => (
                                <div key={sIdx}>
                                    <div className="text-xs font-semibold text-gray-700 bg-gray-50 px-2 py-1 rounded">{section.name}</div>
                                    <div className="pl-2 space-y-1 mt-1">
                                        {section.items.map((item, iIdx) => (
                                            <div key={iIdx} className="flex justify-between text-xs text-gray-600">
                                                <span className='text-sm md:text-base'>{item.name} {item.quantity > 1 && `(x${item.quantity})`}</span>
                                                <span className='text-sm md:text-base'>₹{(item.quantity * item.unitPrice).toLocaleString()}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                            {/* Fallback for legacy data that has lineItems but no sections */}
                            {(!quote.sections && (quote as any).lineItems) && (
                                <div>
                                    <div className="text-xs font-semibold text-gray-400 bg-gray-50 px-2 py-1 rounded">Legacy Items</div>
                                    <div className="pl-2 space-y-1 mt-1">
                                        {(quote as any).lineItems.map((item: any, idx: number) => (
                                            <div key={idx} className="flex justify-between text-xs text-gray-600">
                                                <span>{item.description || item.name} (x{item.quantity})</span>
                                                <span>₹{(item.quantity * item.unitPrice).toLocaleString()}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </CardContent>
                    <div className="px-4 py-2 border-t text-xs flex justify-end gap-x-2">
                        Status: <span className="font-semibold">{quote.status}</span>
                    </div>
                </Card>
            ))}
        </div>
    );
}
