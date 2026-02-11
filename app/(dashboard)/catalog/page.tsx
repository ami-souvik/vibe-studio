import { getMasterSections, getMasterItems } from '@/lib/actions/catalog-actions';
import { CatalogEditor } from '@/components/settings/catalog-editor';

export default async function CatalogSettingsPage() {
    const sections = await getMasterSections();
    const items = await getMasterItems();

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-xl md:text-3xl font-bold tracking-tight text-gray-900">Catalog Manager</h1>
                <p className="text-xs md:text-base text-gray-500">Manage your master list of sections and items for quick quotation building.</p>
            </div>
            <CatalogEditor initialSections={sections} initialItems={items} />
        </div>
    );
}
