import { getVendors } from '@/lib/actions/vendor-actions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/core';

export default async function VendorList() {
    const vendors = await getVendors();

    if (vendors.length === 0) {
        return (
            <div className="text-center p-12 bg-gray-50 rounded-lg border-2 border-dashed">
                <h3 className="text-lg font-medium text-gray-900">No vendors found</h3>
                <p className="mt-1 text-sm text-gray-500">Add vendors to start assigning projects.</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto rounded-lg border bg-white">
            <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-400 uppercase text-xs">
                    <tr>
                        <th className="p-2">Name</th>
                        <th className="p-2">Type</th>
                        <th className="p-2">City</th>
                        <th className="p-2">Services</th>
                        <th className="p-2">Status</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {vendors.map((vendor) => (
                        <tr key={vendor.id} className="hover:bg-gray-50 transition-colors">
                            <td className="p-2 font-medium text-gray-900">
                                {vendor.name}
                            </td>
                            <td className="p-2">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                    {vendor.type}
                                </span>
                            </td>
                            <td className="p-2 text-gray-600">
                                {vendor.city}
                            </td>
                            <td className="p-2 text-gray-500">
                                {vendor.services?.join(', ') || '-'}
                            </td>
                            <td className="p-2">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20">
                                    Active
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
