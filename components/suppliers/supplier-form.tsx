'use client'

import { useActionState } from 'react'
import { createSupplier, updateSupplier } from '@/app/actions/suppliers'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useEffect } from 'react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

type Supplier = {
  id: number
  name: string
  contactPerson: string | null
  email: string | null
  phone: string | null
  address: string | null
  status: string | null
}

type SupplierFormProps = {
  supplier?: Supplier
  mode: 'create' | 'edit'
  onSuccess?: () => void
}

export function SupplierForm({ supplier, mode, onSuccess }: SupplierFormProps) {
  const router = useRouter()

  const action = mode === 'create' ? createSupplier : updateSupplier.bind(null, supplier!.id)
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
        <Label htmlFor="name">Supplier Name *</Label>
        <Input
          id="name"
          name="name"
          defaultValue={supplier?.name}
          placeholder="Enter supplier name"
          required
        />
        {state?.errors?.name && <p className="text-sm text-red-500">{state.errors.name[0]}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="contactPerson">Contact Person</Label>
        <Input
          id="contactPerson"
          name="contactPerson"
          defaultValue={supplier?.contactPerson || ''}
          placeholder="Enter contact person name"
        />
        {state?.errors?.contactPerson && (
          <p className="text-sm text-red-500">{state.errors.contactPerson[0]}</p>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            defaultValue={supplier?.email || ''}
            placeholder="supplier@example.com"
          />
          {state?.errors?.email && <p className="text-sm text-red-500">{state.errors.email[0]}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            defaultValue={supplier?.phone || ''}
            placeholder="+1 234 567 8900"
          />
          {state?.errors?.phone && <p className="text-sm text-red-500">{state.errors.phone[0]}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Address</Label>
        <Textarea
          id="address"
          name="address"
          defaultValue={supplier?.address || ''}
          placeholder="Enter supplier address"
          rows={3}
        />
        {state?.errors?.address && (
          <p className="text-sm text-red-500">{state.errors.address[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="status">Status *</Label>
        <Select name="status" defaultValue={supplier?.status || 'active'}>
          <SelectTrigger>
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
        {state?.errors?.status && <p className="text-sm text-red-500">{state.errors.status[0]}</p>}
      </div>

      <div className="flex gap-4">
        <Button type="submit" disabled={pending}>
          {pending ? 'Saving...' : mode === 'create' ? 'Create Supplier' : 'Update Supplier'}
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
