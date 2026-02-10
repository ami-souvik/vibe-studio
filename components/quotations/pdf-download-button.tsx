'use client';

import { usePDF } from '@react-pdf/renderer';
import { Quotation, TemplateConfig } from '@/lib/types';
import { QuotationPdfDocument } from './pdf-document';
import { Button } from '@/components/ui/button';
import { FileText, Loader2, AlertCircle } from 'lucide-react';
import { useEffect, useState } from 'react';

interface PdfDownloadButtonProps {
    quotation: Quotation;
    config?: TemplateConfig;
}

// Inner component that actually uses the usePDF hook
function PDFGenerator({ quotation, config }: PdfDownloadButtonProps) {
    const [instance, updateInstance] = usePDF({
        document: <QuotationPdfDocument quotation={quotation} config={config} />,
    });

    // Force update when quotation or config changes
    useEffect(() => {
        updateInstance(<QuotationPdfDocument quotation={quotation} config={config} />);
    }, [quotation, config, updateInstance]);

    const handleDownload = () => {
        if (instance.url && !instance.loading && !instance.error) {
            const link = document.createElement('a');
            link.href = instance.url;
            link.download = `quote-${quotation.id.slice(0, 8)}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    if (instance.error) {
        console.error("PDF Generation Error:", instance.error);
        return (
            <Button variant="ghost" size="sm" title="Error generating PDF" className="text-red-500">
                <AlertCircle className="h-4 w-4" />
            </Button>
        );
    }

    return (
        <Button
            variant="ghost"
            size="sm"
            onClick={handleDownload}
            disabled={instance.loading}
            title="Download PDF"
        >
            {instance.loading ? (
                <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
            ) : (
                <FileText className="h-4 w-4 text-gray-500 hover:text-blue-600" />
            )}
        </Button>
    );
}

// Main component with mounting guard to prevent SSR issues
export function PdfDownloadButton(props: PdfDownloadButtonProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return (
            <Button variant="ghost" size="sm" disabled>
                <FileText className="h-4 w-4 text-gray-300" />
            </Button>
        );
    }

    return <PDFGenerator {...props} />;
}
