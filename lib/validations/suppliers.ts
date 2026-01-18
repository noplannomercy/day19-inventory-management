import { z } from 'zod'

export const supplierSchema = z.object({
  name: z.string().min(1, 'Supplier name is required').max(200, 'Name must be 200 characters or less'),
  contactPerson: z.string().max(100, 'Contact person must be 100 characters or less').optional().or(z.literal('')),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  phone: z.string().max(20, 'Phone must be 20 characters or less').optional().or(z.literal('')),
  address: z.string().max(500, 'Address must be 500 characters or less').optional().or(z.literal('')),
  status: z.enum(['active', 'inactive']).default('active'),
})

export const updateSupplierSchema = z.object({
  name: z.string().min(1, 'Supplier name is required').max(200, 'Name must be 200 characters or less'),
  contactPerson: z.string().max(100, 'Contact person must be 100 characters or less').optional().or(z.literal('')),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  phone: z.string().max(20, 'Phone must be 20 characters or less').optional().or(z.literal('')),
  address: z.string().max(500, 'Address must be 500 characters or less').optional().or(z.literal('')),
  status: z.enum(['active', 'inactive']),
})

export type SupplierInput = z.infer<typeof supplierSchema>
export type UpdateSupplierInput = z.infer<typeof updateSupplierSchema>
