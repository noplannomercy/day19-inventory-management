'use server'

import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { suppliers } from '@/db/schema'
import { supplierSchema, updateSupplierSchema } from '@/lib/validations/suppliers'
import { safeRevalidatePath } from '@/lib/utils/revalidate'

type ActionState = {
  errors?: Record<string, string[]>
  message?: string
} | null

export async function createSupplier(
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  // Parse and validate input - convert null to empty string for proper validation messages
  const validatedFields = supplierSchema.safeParse({
    name: formData.get('name') || '',
    contactPerson: formData.get('contactPerson') || undefined,
    email: formData.get('email') || '',
    phone: formData.get('phone') || undefined,
    address: formData.get('address') || undefined,
    status: formData.get('status') || 'active',
  })

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    }
  }

  try {
    // Insert supplier
    await db.insert(suppliers).values(validatedFields.data)

    safeRevalidatePath('/suppliers')
    return { message: 'Supplier created successfully' }
  } catch (error) {
    return { message: 'Database error: Failed to create supplier' }
  }
}

export async function updateSupplier(
  id: number,
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  // Parse and validate input - convert null to empty string for proper validation messages
  const validatedFields = updateSupplierSchema.safeParse({
    name: formData.get('name') || '',
    contactPerson: formData.get('contactPerson') || undefined,
    email: formData.get('email') || '',
    phone: formData.get('phone') || undefined,
    address: formData.get('address') || undefined,
    status: formData.get('status'),
  })

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    }
  }

  try {
    // Check if supplier exists
    const existingSupplier = await db
      .select({ id: suppliers.id })
      .from(suppliers)
      .where(eq(suppliers.id, id))
      .limit(1)

    if (existingSupplier.length === 0) {
      return {
        message: 'Supplier not found',
      }
    }

    // Update supplier
    await db
      .update(suppliers)
      .set({
        ...validatedFields.data,
        updatedAt: new Date(),
      })
      .where(eq(suppliers.id, id))

    safeRevalidatePath('/suppliers')
    return { message: 'Supplier updated successfully' }
  } catch (error) {
    return { message: 'Database error: Failed to update supplier' }
  }
}

export async function deleteSupplier(id: number): Promise<ActionState> {
  try {
    // Check if supplier exists
    const existingSupplier = await db
      .select({ id: suppliers.id })
      .from(suppliers)
      .where(eq(suppliers.id, id))
      .limit(1)

    if (existingSupplier.length === 0) {
      return {
        message: 'Supplier not found',
      }
    }

    // Delete supplier
    await db.delete(suppliers).where(eq(suppliers.id, id))

    safeRevalidatePath('/suppliers')
    return { message: 'Supplier deleted successfully' }
  } catch (error) {
    return { message: 'Database error: Failed to delete supplier' }
  }
}
