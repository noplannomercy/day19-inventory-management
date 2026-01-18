import { eq, asc } from 'drizzle-orm'
import { db } from '@/db'
import { suppliers } from '@/db/schema'

// ============================================
// SUPPLIER QUERIES
// ============================================

/**
 * Get all suppliers ordered by name
 */
export async function getSuppliers() {
  return db
    .select()
    .from(suppliers)
    .orderBy(asc(suppliers.name))
}

/**
 * Get only active suppliers
 */
export async function getActiveSuppliers() {
  return db
    .select()
    .from(suppliers)
    .where(eq(suppliers.status, 'active'))
    .orderBy(asc(suppliers.name))
}

/**
 * Get a single supplier by ID
 */
export async function getSupplierById(id: number) {
  const result = await db
    .select()
    .from(suppliers)
    .where(eq(suppliers.id, id))
    .limit(1)

  return result[0]
}
