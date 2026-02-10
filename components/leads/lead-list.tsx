import { getLeads } from '@/lib/actions/lead-actions';
import { LeadListClient } from '@/components/leads/lead-list-client';

export default async function LeadList() {
    const leads = await getLeads();

    return <LeadListClient leads={leads} />;
}
