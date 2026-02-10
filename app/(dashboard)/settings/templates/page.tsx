import { getTemplateConfig } from '@/lib/actions/template-actions';
import { TemplateSettingsForm } from '@/components/settings/template-form';

export default async function TemplateSettingsPage() {
    const config = await getTemplateConfig();

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-gray-900">PDF Template Settings</h1>
                <p className="text-gray-500">Configure the default content for your quotation PDFs.</p>
            </div>
            <TemplateSettingsForm defaultConfig={config} />
        </div>
    );
}
