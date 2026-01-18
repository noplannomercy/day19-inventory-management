'use server'

import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { categories } from '@/db/schema'
import { categorySchema } from '@/lib/validations/categories'
import { safeRevalidatePath } from '@/lib/utils/revalidate'

type ActionState = {
  errors?: Record<string, string[]>
  message?: string
} | null

export async function createCategory(
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  // Parse and validate input - convert null to empty string for proper validation messages
  const validatedFields = categorySchema.safeParse({
    name: formData.get('name') || '',
    description: formData.get('description') || undefined,
  })

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    }
  }

  try {
    // Check if category name already exists
    const existingCategory = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.name, validatedFields.data.name))
      .limit(1)

    if (existingCategory.length > 0) {
      return {
        message: 'Category name already exists',
      }
    }

    // Insert category
    await db.insert(categories).values(validatedFields.data)

    safeRevalidatePath('/categories')
    safeRevalidatePath('/products')
    return { message: 'Category created successfully' }
  } catch (error) {
    return { message: 'Database error: Failed to create category' }
  }
}

export async function updateCategory(
  id: number,
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  // Parse and validate input - convert null to empty string for proper validation messages
  const validatedFields = categorySchema.safeParse({
    name: formData.get('name') || '',
    description: formData.get('description') || undefined,
  })

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    }
  }

  try {
    // Check if category exists
    const existingCategory = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.id, id))
      .limit(1)

    if (existingCategory.length === 0) {
      return {
        message: 'Category not found',
      }
    }

    // Check if name is taken by another category
    const duplicateName = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.name, validatedFields.data.name))
      .limit(1)

    if (duplicateName.length > 0 && duplicateName[0].id !== id) {
      return {
        message: 'Category name already exists',
      }
    }

    // Update category
    await db
      .update(categories)
      .set(validatedFields.data)
      .where(eq(categories.id, id))

    safeRevalidatePath('/categories')
    safeRevalidatePath('/products')
    return { message: 'Category updated successfully' }
  } catch (error) {
    return { message: 'Database error: Failed to update category' }
  }
}

export async function deleteCategory(id: number): Promise<ActionState> {
  try {
    // Check if category exists
    const existingCategory = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.id, id))
      .limit(1)

    if (existingCategory.length === 0) {
      return {
        message: 'Category not found',
      }
    }

    // Delete category
    await db.delete(categories).where(eq(categories.id, id))

    safeRevalidatePath('/categories')
    safeRevalidatePath('/products')
    return { message: 'Category deleted successfully' }
  } catch (error) {
    return { message: 'Database error: Failed to delete category' }
  }
}
