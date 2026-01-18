import { sql, eq, and, isNull, desc, between } from 'drizzle-orm'
import { db } from '@/db'
import { products, categories, stockTransactions } from '@/db/schema'

// ============================================
// DASHBOARD QUERIES
// ============================================

/**
 * Get dashboard statistics
 */
export async function getDashboardStats() {
  const result = await db
    .select({
      totalProducts: sql<number>`count(*)::int`,
      totalValue: sql<number>`coalesce(sum(${products.quantity} * ${products.unitPrice}), 0)::numeric`,
      lowStockCount: sql<number>`count(*) filter (
        where ${products.quantity} <= ${products.minStockLevel}
        and ${products.quantity} > 0
      )::int`,
      outOfStockCount: sql<number>`count(*) filter (
        where ${products.quantity} = 0
      )::int`,
    })
    .from(products)
    .where(isNull(products.deletedAt))

  return result[0] || {
    totalProducts: 0,
    totalValue: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
  }
}

/**
 * Get stock movements by date (last N days)
 */
export async function getStockMovements(days = 30) {
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)

  const result = await db
    .select({
      date: sql<string>`date(${stockTransactions.transactionDate})`,
      stockIn: sql<number>`coalesce(sum(case when ${stockTransactions.type} = 'IN' then ${stockTransactions.quantity} else 0 end), 0)::int`,
      stockOut: sql<number>`coalesce(sum(case when ${stockTransactions.type} = 'OUT' then ${stockTransactions.quantity} else 0 end), 0)::int`,
    })
    .from(stockTransactions)
    .where(between(stockTransactions.transactionDate, startDate, new Date()))
    .groupBy(sql`date(${stockTransactions.transactionDate})`)
    .orderBy(sql`date(${stockTransactions.transactionDate})`)

  return result
}

/**
 * Get category distribution (product count and total value per category)
 */
export async function getCategoryDistribution() {
  const result = await db
    .select({
      categoryId: categories.id,
      categoryName: categories.name,
      productCount: sql<number>`count(${products.id})::int`,
      totalQuantity: sql<number>`coalesce(sum(${products.quantity}), 0)::int`,
      totalValue: sql<number>`coalesce(sum(${products.quantity} * ${products.unitPrice}), 0)::numeric`,
    })
    .from(categories)
    .leftJoin(
      products,
      and(
        eq(products.categoryId, categories.id),
        isNull(products.deletedAt)
      )
    )
    .groupBy(categories.id, categories.name)
    .orderBy(desc(sql`coalesce(sum(${products.quantity} * ${products.unitPrice}), 0)`))

  return result
}

/**
 * Get top products by transaction count (last N days)
 */
export async function getTopProducts(days = 30, limit = 10) {
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)

  const result = await db
    .select({
      productId: products.id,
      productName: products.name,
      productSku: products.sku,
      transactionCount: sql<number>`count(${stockTransactions.id})::int`,
      totalIn: sql<number>`coalesce(sum(case when ${stockTransactions.type} = 'IN' then ${stockTransactions.quantity} else 0 end), 0)::int`,
      totalOut: sql<number>`coalesce(sum(case when ${stockTransactions.type} = 'OUT' then ${stockTransactions.quantity} else 0 end), 0)::int`,
    })
    .from(stockTransactions)
    .innerJoin(products, eq(stockTransactions.productId, products.id))
    .where(between(stockTransactions.transactionDate, startDate, new Date()))
    .groupBy(products.id, products.name, products.sku)
    .orderBy(desc(sql`count(${stockTransactions.id})`))
    .limit(limit)

  return result
}
