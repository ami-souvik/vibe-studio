'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Trash2, Loader2 } from 'lucide-react'
import { deleteProject } from '@/lib/actions/project-actions'
import { useRouter } from 'next/navigation'

export function DeleteProjectButton({ projectId, projectName }: { projectId: string, projectName: string }) {
    const [isDeleting, setIsDeleting] = useState(false)
    const router = useRouter()

    async function handleDelete() {
        if (!confirm(`Are you sure you want to delete the project "${projectName}"? This action cannot be undone.`)) {
            return
        }

        setIsDeleting(true)
        try {
            const result = await deleteProject(projectId)
            if (result.success) {
                router.push('/projects')
                router.refresh()
            } else {
                alert('Failed to delete project')
            }
        } catch (error) {
            console.error(error)
            alert('An error occurred while deleting the project')
        } finally {
            setIsDeleting(false)
        }
    }

    return (
        <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
            className="gap-2"
        >
            {isDeleting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
                <Trash2 className="h-4 w-4" />
            )}
            Delete Project
        </Button>
    )
}
