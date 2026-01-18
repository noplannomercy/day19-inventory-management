'use client'

import { useActionState } from 'react'
import { createCategory, updateCategory } from '@/app/actions/categories'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useEffect } from 'react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

type Category = {
  id: number
  name: string
  description: string | null
}

type CategoryFormProps = {
  category?: Category
  mode: 'create' | 'edit'
  onSuccess?: () => void
}

export function CategoryForm({ category, mode, onSuccess }: CategoryFormProps) {
  const router = useRouter()

  const action = mode === 'create' ? createCategory : updateCategory.bind(null, category!.id)
  const [state, formAction, pending] = useActionState(action, null)

  useEffect(() => {
    if (state?.message && !state?.errors) {
      if (state.message.includes('successfully')) {
        toast.success(state.message)
        onSuccess?.()
        if (mode === 'create') {
          // Reset form by refreshing the page
          router.refresh()
        }
      } else {
        toast.error(state.message)
      }
    }
  }, [state, router, mode, onSuccess])

  return (
    <form action={formAction} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="name">Category Name *</Label>
        <Input
          id="name"
          name="name"
          defaultValue={category?.name}
          placeholder="Enter category name"
          required
        />
        {state?.errors?.name && <p className="text-sm text-red-500">{state.errors.name[0]}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          defaultValue={category?.description || ''}
          placeholder="Enter category description"
          rows={3}
        />
        {state?.errors?.description && (
          <p className="text-sm text-red-500">{state.errors.description[0]}</p>
        )}
      </div>

      <div className="flex gap-4">
        <Button type="submit" disabled={pending}>
          {pending ? 'Saving...' : mode === 'create' ? 'Create Category' : 'Update Category'}
        </Button>
        {mode === 'edit' && (
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={pending}
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  )
}
