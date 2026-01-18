import { eq, asc } from 'drizzle-orm'
import { db } from '@/db'
import { categories } from '@/db/schema'

// ============================================
// CATEGORY QUERIES
// ============================================

/**
 * Get all categories ordered by name
 */
export async function getCategories() {
  return db
    .select()
    .from(categories)
    .orderBy(asc(categories.name))
}

/**
 * Get a single category by ID
 */
export async function getCategoryById(id: number) {
  const result = await db
    .select()
    .from(categories)
    .where(eq(categories.id, id))
    .limit(1)

  return result[0]
}
