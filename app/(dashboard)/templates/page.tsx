import { getTemplateConfig } from '@/lib/actions/template-actions';
import { TemplateSettingsForm } from '@/components/settings/template-form';

export default async function TemplateSettingsPage() {
    const config = await getTemplateConfig();

    return (
        <TemplateSettingsForm defaultConfig={config} />
    );
}
