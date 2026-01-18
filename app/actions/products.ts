'use server'

import { eq, and, isNull } from 'drizzle-orm'
import { db } from '@/db'
import { products, stockTransactions } from '@/db/schema'
import { productSchema, updateProductSchema } from '@/lib/validations/products'
import { safeRevalidatePath } from '@/lib/utils/revalidate'

type ActionState = {
  errors?: Record<string, string[]>
  message?: string
} | null

export async function createProduct(
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  // Parse and validate input - convert null to empty string for proper validation messages
  const validatedFields = productSchema.safeParse({
    sku: formData.get('sku') || '',
    name: formData.get('name') || '',
    categoryId: formData.get('categoryId') || undefined,
    quantity: formData.get('quantity'),
    unitPrice: formData.get('unitPrice'),
    minStockLevel: formData.get('minStockLevel'),
    description: formData.get('description') || undefined,
    unitOfMeasure: formData.get('unitOfMeasure') || undefined,
  })

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    }
  }

  // Check if SKU already exists
  try {
    const existingProduct = await db
      .select({ id: products.id })
      .from(products)
      .where(and(eq(products.sku, validatedFields.data.sku), isNull(products.deletedAt)))
      .limit(1)

    if (existingProduct.length > 0) {
      return {
        message: 'SKU already exists',
      }
    }

    // Insert product - convert unitPrice to string for decimal type
    await db.insert(products).values({
      ...validatedFields.data,
      unitPrice: String(validatedFields.data.unitPrice),
    })

    safeRevalidatePath('/products')
    safeRevalidatePath('/')
    return { message: 'Product created successfully' }
  } catch (error) {
    return { message: 'Database error: Failed to create product' }
  }
}

export async function updateProduct(
  id: number,
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  // Parse and validate input - convert null to empty string for proper validation messages
  const validatedFields = updateProductSchema.safeParse({
    name: formData.get('name') || '',
    categoryId: formData.get('categoryId') || null,
    unitPrice: formData.get('unitPrice'),
    minStockLevel: formData.get('minStockLevel'),
    description: formData.get('description') || undefined,
    unitOfMeasure: formData.get('unitOfMeasure') || undefined,
  })

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    }
  }

  try {
    // Check if product exists
    const existingProduct = await db
      .select({ id: products.id })
      .from(products)
      .where(and(eq(products.id, id), isNull(products.deletedAt)))
      .limit(1)

    if (existingProduct.length === 0) {
      return {
        message: 'Product not found',
      }
    }

    // Update product - convert unitPrice to string for decimal type
    await db
      .update(products)
      .set({
        ...validatedFields.data,
        unitPrice: String(validatedFields.data.unitPrice),
        updatedAt: new Date(),
      })
      .where(eq(products.id, id))

    safeRevalidatePath('/products')
    safeRevalidatePath(`/products/${id}`)
    safeRevalidatePath('/')
    return { message: 'Product updated successfully' }
  } catch (error) {
    return { message: 'Database error: Failed to update product' }
  }
}

export async function deleteProduct(id: number): Promise<ActionState> {
  try {
    // Check if product exists
    const existingProduct = await db
      .select({ id: products.id })
      .from(products)
      .where(and(eq(products.id, id), isNull(products.deletedAt)))
      .limit(1)

    if (existingProduct.length === 0) {
      return {
        message: 'Product not found',
      }
    }

    // Check if product has transaction history
    const transactionCount = await db
      .select({ count: stockTransactions.id })
      .from(stockTransactions)
      .where(eq(stockTransactions.productId, id))
      .limit(1)

    if (transactionCount.length > 0) {
      // Soft delete - has transaction history
      await db
        .update(products)
        .set({ deletedAt: new Date() })
        .where(eq(products.id, id))
    } else {
      // Hard delete - no transaction history
      await db.delete(products).where(eq(products.id, id))
    }

    safeRevalidatePath('/products')
    safeRevalidatePath('/')
    return { message: 'Product deleted successfully' }
  } catch (error) {
    return { message: 'Database error: Failed to delete product' }
  }
}
