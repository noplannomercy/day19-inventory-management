'use client'

import { useActionState } from 'react'
import { stockOut } from '@/app/actions/transactions'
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
  quantity: number
}

type StockOutFormProps = {
  products: Product[]
  onSuccess?: () => void
}

export function StockOutForm({ products, onSuccess }: StockOutFormProps) {
  const [state, formAction, pending] = useActionState(stockOut, null)
  const [date, setDate] = useState<Date>(new Date())
  const [selectedProductId, setSelectedProductId] = useState<string>('')

  const selectedProduct = products.find((p) => p.id.toString() === selectedProductId)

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
        <Select name="productId" value={selectedProductId} onValueChange={setSelectedProductId} required>
          <SelectTrigger>
            <SelectValue placeholder="Select a product" />
          </SelectTrigger>
          <SelectContent>
            {products.map((product) => (
              <SelectItem key={product.id} value={product.id.toString()}>
                {product.name} ({product.sku}) - Available: {product.quantity}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {state?.errors?.productId && (
          <p className="text-sm text-red-500">{state.errors.productId[0]}</p>
        )}
      </div>

      {selectedProduct && (
        <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-900">
          <p className="font-medium">Available Stock: {selectedProduct.quantity}</p>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="quantity">Quantity *</Label>
        <Input
          id="quantity"
          name="quantity"
          type="number"
          min="1"
          max={selectedProduct?.quantity || undefined}
          placeholder="Enter quantity"
          required
        />
        {state?.errors?.quantity && (
          <p className="text-sm text-red-500">{state.errors.quantity[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="reason">Reason *</Label>
        <Select name="reason" required>
          <SelectTrigger>
            <SelectValue placeholder="Select a reason" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Sale">Sale</SelectItem>
            <SelectItem value="Damage">Damage</SelectItem>
            <SelectItem value="Loss">Loss</SelectItem>
            <SelectItem value="Return">Return</SelectItem>
            <SelectItem value="Transfer">Transfer</SelectItem>
            <SelectItem value="Other">Other</SelectItem>
          </SelectContent>
        </Select>
        {state?.errors?.reason && (
          <p className="text-sm text-red-500">{state.errors.reason[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="referenceNo">Reference Number</Label>
        <Input id="referenceNo" name="referenceNo" placeholder="e.g., SO-12345" />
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

      <Button type="submit" disabled={pending || !selectedProductId} className="w-full">
        {pending ? 'Processing...' : 'Record Stock Out'}
      </Button>
    </form>
  )
}
