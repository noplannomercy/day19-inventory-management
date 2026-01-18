import { z } from 'zod'

export const stockInSchema = z.object({
  productId: z.coerce.number().int().positive('Product is required'),
  quantity: z.coerce.number().int().positive('Quantity must be positive'),
  supplierId: z.coerce.number().int().positive().optional().nullable(),
  unitCost: z.coerce.number().positive('Unit cost must be positive').optional().nullable(),
  reason: z.string().min(1, 'Reason is required').max(500, 'Reason must be 500 characters or less'),
  notes: z.string().max(1000, 'Notes must be 1000 characters or less').optional().or(z.literal('')),
})

export const stockOutSchema = z.object({
  productId: z.coerce.number().int().positive('Product is required'),
  quantity: z.coerce.number().int().positive('Quantity must be positive'),
  reason: z.string().min(1, 'Reason is required').max(500, 'Reason must be 500 characters or less'),
  notes: z.string().max(1000, 'Notes must be 1000 characters or less').optional().or(z.literal('')),
})

export type StockInInput = z.infer<typeof stockInSchema>
export type StockOutInput = z.infer<typeof stockOutSchema>
