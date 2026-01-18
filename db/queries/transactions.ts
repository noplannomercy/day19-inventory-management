import { eq, and, between, desc, sql } from 'drizzle-orm'
import { db } from '@/db'
import { stockTransactions, products, suppliers } from '@/db/schema'
import type { TransactionType } from '@/types'

// ============================================
// TRANSACTION QUERIES
// ============================================

export type GetTransactionsOptions = {
  type?: TransactionType
  productId?: number
  supplierId?: number
  startDate?: Date
  endDate?: Date
  page?: number
  limit?: number
}

/**
 * Get transactions with optional filtering and pagination
 */
export async function getTransactions(options: GetTransactionsOptions = {}) {
  const {
    type,
    productId,
    supplierId,
    startDate,
    endDate,
    page = 1,
    limit = 20,
  } = options

  const conditions = []

  // Type filter
  if (type) {
    conditions.push(eq(stockTransactions.type, type))
  }

  // Product filter
  if (productId) {
    conditions.push(eq(stockTransactions.productId, productId))
  }

  // Supplier filter
  if (supplierId) {
    conditions.push(eq(stockTransactions.supplierId, supplierId))
  }

  // Date range filter
  if (startDate && endDate) {
    conditions.push(between(stockTransactions.transactionDate, startDate, endDate))
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined

  return db
    .select({
      id: stockTransactions.id,
      productId: stockTransactions.productId,
      productName: products.name,
      productSku: products.sku,
      type: stockTransactions.type,
      quantity: stockTransactions.quantity,
      supplierId: stockTransactions.supplierId,
      supplierName: suppliers.name,
      reason: stockTransactions.reason,
      unitCost: stockTransactions.unitCost,
      referenceNo: stockTransactions.referenceNo,
      notes: stockTransactions.notes,
      transactionDate: stockTransactions.transactionDate,
      createdAt: stockTransactions.createdAt,
    })
    .from(stockTransactions)
    .innerJoin(products, eq(stockTransactions.productId, products.id))
    .leftJoin(suppliers, eq(stockTransactions.supplierId, suppliers.id))
    .where(whereClause)
    .orderBy(desc(stockTransactions.transactionDate))
    .limit(limit)
    .offset((page - 1) * limit)
}

/**
 * Get recent transactions (default 10)
 */
export async function getRecentTransactions(limit = 10) {
  return db
    .select({
      id: stockTransactions.id,
      productId: stockTransactions.productId,
      productName: products.name,
      productSku: products.sku,
      type: stockTransactions.type,
      quantity: stockTransactions.quantity,
      supplierId: stockTransactions.supplierId,
      supplierName: suppliers.name,
      reason: stockTransactions.reason,
      transactionDate: stockTransactions.transactionDate,
    })
    .from(stockTransactions)
    .innerJoin(products, eq(stockTransactions.productId, products.id))
    .leftJoin(suppliers, eq(stockTransactions.supplierId, suppliers.id))
    .orderBy(desc(stockTransactions.transactionDate))
    .limit(limit)
}

/**
 * Get transaction statistics for a date range
 */
export async function getTransactionStats(startDate: Date, endDate: Date) {
  const result = await db
    .select({
      totalIn: sql<number>`coalesce(sum(case when ${stockTransactions.type} = 'IN' then ${stockTransactions.quantity} else 0 end), 0)::int`,
      totalOut: sql<number>`coalesce(sum(case when ${stockTransactions.type} = 'OUT' then ${stockTransactions.quantity} else 0 end), 0)::int`,
      netChange: sql<number>`coalesce(
        sum(case when ${stockTransactions.type} = 'IN' then ${stockTransactions.quantity} else 0 end) -
        sum(case when ${stockTransactions.type} = 'OUT' then ${stockTransactions.quantity} else 0 end),
        0
      )::int`,
    })
    .from(stockTransactions)
    .where(between(stockTransactions.transactionDate, startDate, endDate))

  return result[0] || { totalIn: 0, totalOut: 0, netChange: 0 }
}
