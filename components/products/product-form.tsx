'use client'

import { useActionState } from 'react'
import { createProduct, updateProduct } from '@/app/actions/products'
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

type Category = {
  id: number
  name: string
}

type Product = {
  id: number
  sku: string
  name: string
  description: string | null
  categoryId: number | null
  quantity: number
  unitPrice: string
  minStockLevel: number
  unitOfMeasure: string | null
}

type ProductFormProps = {
  categories: Category[]
  product?: Product
  mode: 'create' | 'edit'
}

export function ProductForm({ categories, product, mode }: ProductFormProps) {
  const router = useRouter()

  const action = mode === 'create' ? createProduct : updateProduct.bind(null, product!.id)
  const [state, formAction, pending] = useActionState(action, null)

  useEffect(() => {
    if (state?.message && !state?.errors) {
      if (state.message.includes('successfully')) {
        toast.success(state.message)
        if (mode === 'create') {
          router.push('/products')
        }
      } else {
        toast.error(state.message)
      }
    }
  }, [state, router, mode])

  return (
    <form action={formAction} className="space-y-6">
      {mode === 'create' && (
        <div className="space-y-2">
          <Label htmlFor="sku">SKU *</Label>
          <Input
            id="sku"
            name="sku"
            defaultValue={product?.sku}
            placeholder="Enter product SKU"
            required
          />
          {state?.errors?.sku && (
            <p className="text-sm text-red-500">{state.errors.sku[0]}</p>
          )}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="name">Name *</Label>
        <Input
          id="name"
          name="name"
          defaultValue={product?.name}
          placeholder="Enter product name"
          required
        />
        {state?.errors?.name && <p className="text-sm text-red-500">{state.errors.name[0]}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          defaultValue={product?.description || ''}
          placeholder="Enter product description"
          rows={3}
        />
        {state?.errors?.description && (
          <p className="text-sm text-red-500">{state.errors.description[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="categoryId">Category</Label>
        <Select name="categoryId" defaultValue={product?.categoryId?.toString()}>
          <SelectTrigger>
            <SelectValue placeholder="Select a category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((category) => (
              <SelectItem key={category.id} value={category.id.toString()}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {state?.errors?.categoryId && (
          <p className="text-sm text-red-500">{state.errors.categoryId[0]}</p>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {mode === 'create' && (
          <div className="space-y-2">
            <Label htmlFor="quantity">Initial Quantity *</Label>
            <Input
              id="quantity"
              name="quantity"
              type="number"
              min="0"
              defaultValue={product?.quantity}
              placeholder="0"
              required
            />
            {state?.errors?.quantity && (
              <p className="text-sm text-red-500">{state.errors.quantity[0]}</p>
            )}
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="unitPrice">Unit Price *</Label>
          <Input
            id="unitPrice"
            name="unitPrice"
            type="number"
            min="0"
            step="0.01"
            defaultValue={product?.unitPrice}
            placeholder="0.00"
            required
          />
          {state?.errors?.unitPrice && (
            <p className="text-sm text-red-500">{state.errors.unitPrice[0]}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="minStockLevel">Min Stock Level *</Label>
          <Input
            id="minStockLevel"
            name="minStockLevel"
            type="number"
            min="0"
            defaultValue={product?.minStockLevel}
            placeholder="0"
            required
          />
          {state?.errors?.minStockLevel && (
            <p className="text-sm text-red-500">{state.errors.minStockLevel[0]}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="unitOfMeasure">Unit of Measure</Label>
          <Input
            id="unitOfMeasure"
            name="unitOfMeasure"
            defaultValue={product?.unitOfMeasure || ''}
            placeholder="e.g., pcs, kg, liters"
          />
          {state?.errors?.unitOfMeasure && (
            <p className="text-sm text-red-500">{state.errors.unitOfMeasure[0]}</p>
          )}
        </div>
      </div>

      <div className="flex gap-4">
        <Button type="submit" disabled={pending}>
          {pending ? 'Saving...' : mode === 'create' ? 'Create Product' : 'Update Product'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={pending}
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}
