import { InferSelectModel, InferInsertModel } from 'drizzle-orm'
import { products, categories, suppliers, stockTransactions } from '@/db/schema'

// ============================================
// SELECT TYPES (for query results)
// ============================================
export type Product = InferSelectModel<typeof products>
export type Category = InferSelectModel<typeof categories>
export type Supplier = InferSelectModel<typeof suppliers>
export type StockTransaction = InferSelectModel<typeof stockTransactions>

// ============================================
// INSERT TYPES (for create operations)
// ============================================
export type NewProduct = InferInsertModel<typeof products>
export type NewCategory = InferInsertModel<typeof categories>
export type NewSupplier = InferInsertModel<typeof suppliers>
export type NewStockTransaction = InferInsertModel<typeof stockTransactions>

// ============================================
// UTILITY TYPES
// ============================================
export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock'
export type TransactionType = 'IN' | 'OUT'
export type SupplierStatus = 'active' | 'inactive'

// Server Action state type
export type ActionState = {
  errors?: Record<string, string[]>
  message?: string
} | null
