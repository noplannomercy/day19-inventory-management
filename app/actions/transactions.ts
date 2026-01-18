'use server'

import { eq, sql } from 'drizzle-orm'
import { db } from '@/db'
import { products, stockTransactions } from '@/db/schema'
import { stockInSchema, stockOutSchema } from '@/lib/validations/transactions'
import { safeRevalidatePath } from '@/lib/utils/revalidate'

type ActionState = {
  errors?: Record<string, string[]>
  message?: string
} | null

export async function stockIn(
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  // Parse and validate input - convert null to empty string for proper validation messages
  const validatedFields = stockInSchema.safeParse({
    productId: formData.get('productId'),
    quantity: formData.get('quantity'),
    supplierId: formData.get('supplierId') || null,
    unitCost: formData.get('unitCost') || null,
    reason: formData.get('reason') || '',
    notes: formData.get('notes') || undefined,
  })

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    }
  }

  const { productId, quantity, supplierId, unitCost, reason, notes } = validatedFields.data

  try {
    // Check if product exists
    const existingProduct = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.id, productId))
      .limit(1)

    if (existingProduct.length === 0) {
      return {
        message: 'Product not found',
      }
    }

    // Use transaction for atomic operation
    await db.transaction(async (tx) => {
      // 1. Create transaction record
      await tx.insert(stockTransactions).values({
        productId,
        type: 'IN',
        quantity,
        supplierId: supplierId || null,
        unitCost: unitCost ? String(unitCost) : null,
        reason,
        notes,
        transactionDate: new Date(),
      })

      // 2. Update product quantity
      await tx
        .update(products)
        .set({
          quantity: sql`${products.quantity} + ${quantity}`,
          updatedAt: new Date(),
        })
        .where(eq(products.id, productId))
    })

    safeRevalidatePath('/')
    safeRevalidatePath('/products')
    safeRevalidatePath('/transactions')
    return { message: 'Stock in recorded successfully' }
  } catch (error) {
    return { message: 'Database error: Failed to record stock in' }
  }
}

export async function stockOut(
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  // Parse and validate input - convert null to empty string for proper validation messages
  const validatedFields = stockOutSchema.safeParse({
    productId: formData.get('productId'),
    quantity: formData.get('quantity'),
    reason: formData.get('reason') || '',
    notes: formData.get('notes') || undefined,
  })

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    }
  }

  const { productId, quantity, reason, notes } = validatedFields.data

  try {
    // Check if product exists and has sufficient stock
    const existingProduct = await db
      .select({ quantity: products.quantity })
      .from(products)
      .where(eq(products.id, productId))
      .limit(1)

    if (existingProduct.length === 0) {
      return {
        message: 'Product not found',
      }
    }

    // Check stock availability BEFORE transaction
    if (existingProduct[0].quantity < quantity) {
      return {
        message: 'Insufficient stock available',
      }
    }

    // Use transaction for atomic operation
    await db.transaction(async (tx) => {
      // 1. Create transaction record
      await tx.insert(stockTransactions).values({
        productId,
        type: 'OUT',
        quantity,
        reason,
        notes,
        transactionDate: new Date(),
      })

      // 2. Update product quantity
      await tx
        .update(products)
        .set({
          quantity: sql`${products.quantity} - ${quantity}`,
          updatedAt: new Date(),
        })
        .where(eq(products.id, productId))
    })

    safeRevalidatePath('/')
    safeRevalidatePath('/products')
    safeRevalidatePath('/transactions')
    return { message: 'Stock out recorded successfully' }
  } catch (error) {
    return { message: 'Database error: Failed to record stock out' }
  }
}
