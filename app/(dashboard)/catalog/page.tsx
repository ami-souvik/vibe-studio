import { getMasterSections, getMasterItems } from '@/lib/actions/catalog-actions';
import { CatalogEditor } from '@/components/settings/catalog-editor';

export default async function CatalogSettingsPage() {
    const sections = await getMasterSections();
    const items = await getMasterItems();

    return (
        <CatalogEditor initialSections={sections} initialItems={items} />
    );
}
