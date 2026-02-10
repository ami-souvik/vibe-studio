'use client';

import { PDFDownloadLink } from '@react-pdf/renderer';
import { Quotation, TemplateConfig } from '@/lib/types';
import { QuotationPdfDocument } from './pdf-document';
import { Button } from '@/components/ui/button';
import { FileText, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';

interface PdfDownloadButtonProps {
    quotation: Quotation;
    config?: TemplateConfig;
}

export function PdfDownloadButton({ quotation, config }: PdfDownloadButtonProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return <Button variant="ghost" size="sm" disabled><Loader2 className="h-4 w-4 animate-spin" /></Button>;
    }

    return (
        <PDFDownloadLink
            document={<QuotationPdfDocument quotation={quotation} config={config} />}
            fileName={`quote-${quotation.id.slice(0, 8)}.pdf`}
        >
            {({ blob, url, loading, error }) => (
                <Button variant="ghost" size="sm" disabled={loading} title="Download PDF">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4 text-gray-500 hover:text-blue-600" />}
                </Button>
            )}
        </PDFDownloadLink>
    );
}
