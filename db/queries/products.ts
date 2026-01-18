import { eq, ilike, and, or, isNull, lte, gt, desc, asc, sql, count } from 'drizzle-orm'
import { db } from '@/db'
import { products, categories } from '@/db/schema'
import type { StockStatus } from '@/types'

// ============================================
// PRODUCT QUERIES
// ============================================

export type GetProductsOptions = {
  search?: string
  categoryId?: number
  status?: StockStatus
  sortBy?: 'name' | 'price' | 'quantity' | 'createdAt'
  sortOrder?: 'asc' | 'desc'
  page?: number
  limit?: number
}

/**
 * Get products with optional filtering, sorting, and pagination
 */
export async function getProducts(options: GetProductsOptions = {}) {
  const {
    search,
    categoryId,
    status,
    sortBy = 'name',
    sortOrder = 'asc',
    page = 1,
    limit = 12,
  } = options

  const conditions = [isNull(products.deletedAt)]

  // Search filter
  if (search) {
    conditions.push(
      or(
        ilike(products.name, `%${search}%`),
        ilike(products.sku, `%${search}%`)
      )!
    )
  }

  // Category filter
  if (categoryId) {
    conditions.push(eq(products.categoryId, categoryId))
  }

  // Stock status filter
  if (status === 'out_of_stock') {
    conditions.push(eq(products.quantity, 0))
  } else if (status === 'low_stock') {
    conditions.push(
      and(
        gt(products.quantity, 0),
        lte(products.quantity, products.minStockLevel)
      )!
    )
  } else if (status === 'in_stock') {
    conditions.push(gt(products.quantity, products.minStockLevel))
  }

  // Sorting
  const orderColumn = {
    name: products.name,
    price: products.unitPrice,
    quantity: products.quantity,
    createdAt: products.createdAt,
  }[sortBy]

  const orderFn = sortOrder === 'desc' ? desc : asc

  return db
    .select({
      id: products.id,
      sku: products.sku,
      name: products.name,
      description: products.description,
      categoryId: products.categoryId,
      categoryName: categories.name,
      quantity: products.quantity,
      unitPrice: products.unitPrice,
      minStockLevel: products.minStockLevel,
      unitOfMeasure: products.unitOfMeasure,
      createdAt: products.createdAt,
      updatedAt: products.updatedAt,
      deletedAt: products.deletedAt,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(and(...conditions))
    .orderBy(orderFn(orderColumn))
    .limit(limit)
    .offset((page - 1) * limit)
}

/**
 * Get a single product by ID
 */
export async function getProductById(id: number) {
  const result = await db
    .select({
      id: products.id,
      sku: products.sku,
      name: products.name,
      description: products.description,
      categoryId: products.categoryId,
      categoryName: categories.name,
      quantity: products.quantity,
      unitPrice: products.unitPrice,
      minStockLevel: products.minStockLevel,
      unitOfMeasure: products.unitOfMeasure,
      createdAt: products.createdAt,
      updatedAt: products.updatedAt,
      deletedAt: products.deletedAt,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(products.id, id), isNull(products.deletedAt)))
    .limit(1)

  return result[0]
}

/**
 * Get low stock products (0 < quantity <= minStockLevel)
 * Excludes out-of-stock products
 */
export async function getLowStockProducts() {
  return db
    .select()
    .from(products)
    .where(
      and(
        isNull(products.deletedAt),
        gt(products.quantity, 0),
        lte(products.quantity, products.minStockLevel)
      )
    )
    .orderBy(asc(products.quantity))
}

/**
 * Get out-of-stock products (quantity = 0)
 */
export async function getOutOfStockProducts() {
  return db
    .select()
    .from(products)
    .where(
      and(
        isNull(products.deletedAt),
        eq(products.quantity, 0)
      )
    )
    .orderBy(asc(products.name))
}

/**
 * Get all alert products (quantity <= minStockLevel)
 * Includes BOTH out-of-stock AND low stock products
 * Used for dashboard alert panel
 */
export async function getAlertProducts() {
  return db
    .select({
      id: products.id,
      sku: products.sku,
      name: products.name,
      quantity: products.quantity,
      minStockLevel: products.minStockLevel,
      unitPrice: products.unitPrice,
      categoryName: categories.name,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(
      and(
        isNull(products.deletedAt),
        lte(products.quantity, products.minStockLevel)
      )
    )
    .orderBy(asc(products.quantity), asc(products.name))
}

/**
 * Get product count with optional filters
 */
export async function getProductCount(filters?: Omit<GetProductsOptions, 'sortBy' | 'sortOrder' | 'page' | 'limit'>) {
  const conditions = [isNull(products.deletedAt)]

  if (filters?.search) {
    conditions.push(
      or(
        ilike(products.name, `%${filters.search}%`),
        ilike(products.sku, `%${filters.search}%`)
      )!
    )
  }

  if (filters?.categoryId) {
    conditions.push(eq(products.categoryId, filters.categoryId))
  }

  if (filters?.status === 'out_of_stock') {
    conditions.push(eq(products.quantity, 0))
  } else if (filters?.status === 'low_stock') {
    conditions.push(
      and(
        gt(products.quantity, 0),
        lte(products.quantity, products.minStockLevel)
      )!
    )
  } else if (filters?.status === 'in_stock') {
    conditions.push(gt(products.quantity, products.minStockLevel))
  }

  const result = await db
    .select({ count: count() })
    .from(products)
    .where(and(...conditions))

  return result[0]?.count ?? 0
}
