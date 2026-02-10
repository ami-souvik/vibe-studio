import { getProjects } from '@/lib/actions/project-actions';
import Link from 'next/link';

export default async function ProjectList() {
    const projects = await getProjects();

    if (projects.length === 0) {
        return (
            <div className="text-center p-12 bg-gray-50 rounded-lg border-2 border-dashed">
                <h3 className="text-lg font-medium text-gray-900">No projects found</h3>
                <p className="mt-1 text-sm text-gray-500">Convert a lead to start a project.</p>
                <div className="mt-6">
                    <Link href="/leads" className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700">
                        Go to Leads
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto rounded-lg border bg-white">
            <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-400 uppercase text-xs">
                    <tr>
                        <th className="p-2">Project Name</th>
                        <th className="p-2">Client</th>
                        <th className="p-2">Budget</th>
                        <th className="p-2">Status</th>
                        <th className="p-2">Created Date</th>
                        <th className="p-2">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {projects.map((project) => (
                        <tr key={project.id} className="hover:bg-gray-50 transition-colors">
                            <td className="p-2 font-medium text-gray-900">
                                <Link href={`/projects/${project.id}`} className="hover:underline text-indigo-600">
                                    {project.name}
                                </Link>
                            </td>
                            <td className="p-2 text-gray-600">
                                {project.clientName}
                            </td>
                            <td className="p-2 font-medium text-gray-900">
                                ₹{project.budget.toLocaleString()}
                            </td>
                            <td className="p-2">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${project.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                    project.status === 'EXECUTION' ? 'bg-yellow-100 text-yellow-800' :
                                        'bg-blue-50 text-blue-700'
                                    }`}>
                                    {project.status}
                                </span>
                            </td>
                            <td className="p-2 text-gray-500 whitespace-nowrap">
                                {new Date(project.createdAt).toLocaleDateString()}
                            </td>
                            <td className="p-2">
                                <Link href={`/projects/${project.id}`} className="text-indigo-600 hover:text-indigo-900 font-medium">
                                    View
                                </Link>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
