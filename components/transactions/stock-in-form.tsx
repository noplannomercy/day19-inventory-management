'use client'

import { useActionState } from 'react'
import { stockIn } from '@/app/actions/transactions'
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
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { CalendarIcon } from 'lucide-react'
import { format } from 'date-fns'
import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

type Product = {
  id: number
  name: string
  sku: string
}

type Supplier = {
  id: number
  name: string
}

type StockInFormProps = {
  products: Product[]
  suppliers: Supplier[]
  onSuccess?: () => void
}

export function StockInForm({ products, suppliers, onSuccess }: StockInFormProps) {
  const [state, formAction, pending] = useActionState(stockIn, null)
  const [date, setDate] = useState<Date>(new Date())

  useEffect(() => {
    if (state?.message && !state?.errors) {
      if (state.message.includes('successfully')) {
        toast.success(state.message)
        onSuccess?.()
      } else {
        toast.error(state.message)
      }
    }
  }, [state, onSuccess])

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="transactionDate" value={date.toISOString()} />

      <div className="space-y-2">
        <Label htmlFor="productId">Product *</Label>
        <Select name="productId" required>
          <SelectTrigger>
            <SelectValue placeholder="Select a product" />
          </SelectTrigger>
          <SelectContent>
            {products.map((product) => (
              <SelectItem key={product.id} value={product.id.toString()}>
                {product.name} ({product.sku})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {state?.errors?.productId && (
          <p className="text-sm text-red-500">{state.errors.productId[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="quantity">Quantity *</Label>
        <Input id="quantity" name="quantity" type="number" min="1" placeholder="Enter quantity" required />
        {state?.errors?.quantity && (
          <p className="text-sm text-red-500">{state.errors.quantity[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="supplierId">Supplier</Label>
        <Select name="supplierId">
          <SelectTrigger>
            <SelectValue placeholder="Select a supplier (optional)" />
          </SelectTrigger>
          <SelectContent>
            {suppliers.map((supplier) => (
              <SelectItem key={supplier.id} value={supplier.id.toString()}>
                {supplier.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {state?.errors?.supplierId && (
          <p className="text-sm text-red-500">{state.errors.supplierId[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="unitCost">Unit Cost</Label>
        <Input id="unitCost" name="unitCost" type="number" min="0" step="0.01" placeholder="0.00" />
        {state?.errors?.unitCost && (
          <p className="text-sm text-red-500">{state.errors.unitCost[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="referenceNo">Reference Number</Label>
        <Input id="referenceNo" name="referenceNo" placeholder="e.g., PO-12345" />
        {state?.errors?.referenceNo && (
          <p className="text-sm text-red-500">{state.errors.referenceNo[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Transaction Date *</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                'w-full justify-start text-left font-normal',
                !date && 'text-muted-foreground'
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {date ? format(date, 'PPP') : <span>Pick a date</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar mode="single" selected={date} onSelect={(d) => d && setDate(d)} initialFocus />
          </PopoverContent>
        </Popover>
        {state?.errors?.transactionDate && (
          <p className="text-sm text-red-500">{state.errors.transactionDate[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" name="notes" placeholder="Additional notes" rows={3} />
        {state?.errors?.notes && <p className="text-sm text-red-500">{state.errors.notes[0]}</p>}
      </div>

      <Button type="submit" disabled={pending} className="w-full">
        {pending ? 'Processing...' : 'Record Stock In'}
      </Button>
    </form>
  )
}
