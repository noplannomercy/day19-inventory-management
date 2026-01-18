import {
  pgTable,
  serial,
  varchar,
  text,
  integer,
  decimal,
  timestamp,
  index,
  check,
} from 'drizzle-orm/pg-core'
import { relations, sql } from 'drizzle-orm'

// ============================================
// CATEGORIES TABLE
// ============================================
export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).unique().notNull(),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => [
  index('categories_name_idx').on(table.name),
])

// ============================================
// PRODUCTS TABLE
// ============================================
export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  sku: varchar('sku', { length: 100 }).unique().notNull(),
  name: varchar('name', { length: 200 }).notNull(),
  description: text('description'),
  categoryId: integer('category_id').references(() => categories.id, {
    onDelete: 'set null',
  }),
  quantity: integer('quantity').notNull().default(0),
  unitPrice: decimal('unit_price', { precision: 10, scale: 2 }).notNull(),
  minStockLevel: integer('min_stock_level').notNull().default(0),
  unitOfMeasure: varchar('unit_of_measure', { length: 50 }),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
  deletedAt: timestamp('deleted_at'),
}, (table) => [
  index('products_sku_idx').on(table.sku),
  index('products_category_id_idx').on(table.categoryId),
  index('products_deleted_at_idx').on(table.deletedAt),
  index('products_quantity_idx').on(table.quantity),
  check('quantity_check', sql`${table.quantity} >= 0`),
  check('price_check', sql`${table.unitPrice} >= 0`),
  check('min_stock_check', sql`${table.minStockLevel} >= 0`),
])

// ============================================
// SUPPLIERS TABLE
// ============================================
export const suppliers = pgTable('suppliers', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 200 }).notNull(),
  contactPerson: varchar('contact_person', { length: 100 }),
  email: varchar('email', { length: 100 }),
  phone: varchar('phone', { length: 20 }),
  address: text('address'),
  notes: text('notes'),
  status: varchar('status', { length: 20 }).default('active'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => [
  index('suppliers_name_idx').on(table.name),
  index('suppliers_status_idx').on(table.status),
  check('status_check', sql`${table.status} IN ('active', 'inactive')`),
])

// ============================================
// STOCK TRANSACTIONS TABLE
// ============================================
export const stockTransactions = pgTable('stock_transactions', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull().references(() => products.id, {
    onDelete: 'restrict',
  }),
  type: varchar('type', { length: 10 }).notNull(),
  quantity: integer('quantity').notNull(),
  supplierId: integer('supplier_id').references(() => suppliers.id, {
    onDelete: 'set null',
  }),
  reason: varchar('reason', { length: 50 }),
  unitCost: decimal('unit_cost', { precision: 10, scale: 2 }),
  referenceNo: varchar('reference_no', { length: 100 }),
  notes: text('notes'),
  transactionDate: timestamp('transaction_date').notNull().defaultNow(),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => [
  index('stock_transactions_product_id_idx').on(table.productId),
  index('stock_transactions_type_idx').on(table.type),
  index('stock_transactions_transaction_date_idx').on(table.transactionDate),
  index('stock_transactions_supplier_id_idx').on(table.supplierId),
  check('quantity_positive', sql`${table.quantity} > 0`),
  check('type_check', sql`${table.type} IN ('IN', 'OUT')`),
])

// ============================================
// RELATIONS
// ============================================
export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}))

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  transactions: many(stockTransactions),
}))

export const suppliersRelations = relations(suppliers, ({ many }) => ({
  transactions: many(stockTransactions),
}))

export const stockTransactionsRelations = relations(stockTransactions, ({ one }) => ({
  product: one(products, {
    fields: [stockTransactions.productId],
    references: [products.id],
  }),
  supplier: one(suppliers, {
    fields: [stockTransactions.supplierId],
    references: [suppliers.id],
  }),
}))
