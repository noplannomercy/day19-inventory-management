import { z } from 'zod'

export const productSchema = z.object({
  sku: z.string().min(1, 'SKU is required').max(100, 'SKU must be 100 characters or less'),
  name: z.string().min(1, 'Product name is required').max(200, 'Name must be 200 characters or less'),
  categoryId: z.coerce.number().int().positive().optional(),
  quantity: z.coerce.number().int().min(0, 'Quantity cannot be negative'),
  unitPrice: z.coerce.number().positive('Unit price must be positive'),
  minStockLevel: z.coerce.number().int().min(0, 'Minimum stock level cannot be negative'),
  description: z.string().optional().or(z.literal('')),
  unitOfMeasure: z.string().max(50, 'Unit of measure must be 50 characters or less').optional().or(z.literal('')),
})

export const updateProductSchema = z.object({
  name: z.string().min(1, 'Product name is required').max(200, 'Name must be 200 characters or less'),
  categoryId: z.coerce.number().int().positive().optional().nullable(),
  unitPrice: z.coerce.number().positive('Unit price must be positive'),
  minStockLevel: z.coerce.number().int().min(0, 'Minimum stock level cannot be negative'),
  description: z.string().optional().or(z.literal('')),
  unitOfMeasure: z.string().max(50, 'Unit of measure must be 50 characters or less').optional().or(z.literal('')),
})

export type ProductInput = z.infer<typeof productSchema>
export type UpdateProductInput = z.infer<typeof updateProductSchema>
