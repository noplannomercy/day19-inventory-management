# Inventory Management System - Database Documentation

## Table of Contents
1. [Overview](#1-overview)
2. [Table Schemas](#2-table-schemas)
3. [Indexes](#3-indexes)
4. [Foreign Key Relationships](#4-foreign-key-relationships)
5. [Drizzle ORM Schema](#5-drizzle-orm-schema)
6. [Sample Queries](#6-sample-queries)
7. [Migration Commands](#7-migration-commands)
8. [Performance Optimization](#8-performance-optimization)

---

## 1. Overview

### Database Configuration
- **Database:** PostgreSQL 16
- **ORM:** Drizzle ORM 0.45.1
- **Driver:** postgres.js 3.4.8

### Entity Relationship Diagram

```mermaid
erDiagram
    categories ||--o{ products : "has many"
    products ||--o{ stock_transactions : "has many"
    suppliers ||--o{ stock_transactions : "supplies"

    categories {
        serial id PK
        varchar(100) name UK "NOT NULL"
        text description
        timestamp created_at "DEFAULT NOW()"
    }

    products {
        serial id PK
        varchar(100) sku UK "NOT NULL"
        varchar(200) name "NOT NULL"
        text description
        integer category_id FK "ON DELETE SET NULL"
        integer quantity "DEFAULT 0, CHECK >= 0"
        decimal(10_2) unit_price "NOT NULL, CHECK >= 0"
        integer min_stock_level "DEFAULT 0, CHECK >= 0"
        varchar(50) unit_of_measure
        timestamp created_at "DEFAULT NOW()"
        timestamp updated_at "DEFAULT NOW()"
        timestamp deleted_at "Soft delete"
    }

    suppliers {
        serial id PK
        varchar(200) name "NOT NULL"
        varchar(100) contact_person
        varchar(100) email
        varchar(20) phone
        text address
        text notes
        varchar(20) status "DEFAULT 'active'"
        timestamp created_at "DEFAULT NOW()"
        timestamp updated_at "DEFAULT NOW()"
    }

    stock_transactions {
        serial id PK
        integer product_id FK "NOT NULL, ON DELETE RESTRICT"
        varchar(10) type "NOT NULL, IN ('IN', 'OUT')"
        integer quantity "NOT NULL, CHECK > 0"
        integer supplier_id FK "ON DELETE SET NULL"
        varchar(50) reason "For OUT transactions"
        decimal(10_2) unit_cost
        varchar(100) reference_no
        text notes
        timestamp transaction_date "NOT NULL, DEFAULT NOW()"
        timestamp created_at "DEFAULT NOW()"
    }
```

---

## 2. Table Schemas

### 2.1 categories

Stores product categories for inventory organization.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | SERIAL | PRIMARY KEY | Auto-incrementing identifier |
| `name` | VARCHAR(100) | UNIQUE, NOT NULL | Category name |
| `description` | TEXT | - | Optional description |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Creation timestamp |

**SQL Definition:**
```sql
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);
```

---

### 2.2 products

Main product inventory table with stock tracking.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | SERIAL | PRIMARY KEY | Auto-incrementing identifier |
| `sku` | VARCHAR(100) | UNIQUE, NOT NULL | Stock Keeping Unit |
| `name` | VARCHAR(200) | NOT NULL | Product name |
| `description` | TEXT | - | Product description |
| `category_id` | INTEGER | FK → categories(id), ON DELETE SET NULL | Category reference |
| `quantity` | INTEGER | NOT NULL, DEFAULT 0, CHECK (>= 0) | Current stock level |
| `unit_price` | DECIMAL(10,2) | NOT NULL, CHECK (>= 0) | Price per unit |
| `min_stock_level` | INTEGER | NOT NULL, DEFAULT 0, CHECK (>= 0) | Low stock threshold |
| `unit_of_measure` | VARCHAR(50) | - | e.g., "pieces", "kg", "liters" |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Creation timestamp |
| `updated_at` | TIMESTAMP | DEFAULT NOW() | Last update timestamp |
| `deleted_at` | TIMESTAMP | - | Soft delete timestamp |

**SQL Definition:**
```sql
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    sku VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
    unit_price DECIMAL(10, 2) NOT NULL CHECK (unit_price >= 0),
    min_stock_level INTEGER NOT NULL DEFAULT 0 CHECK (min_stock_level >= 0),
    unit_of_measure VARCHAR(50),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    deleted_at TIMESTAMP
);
```

**Stock Status Logic:**
- **Out of Stock:** `quantity = 0`
- **Low Stock:** `0 < quantity <= min_stock_level`
- **In Stock:** `quantity > min_stock_level`

---

### 2.3 suppliers

Supplier information for stock-in transactions.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | SERIAL | PRIMARY KEY | Auto-incrementing identifier |
| `name` | VARCHAR(200) | NOT NULL | Supplier company name |
| `contact_person` | VARCHAR(100) | - | Primary contact name |
| `email` | VARCHAR(100) | - | Contact email |
| `phone` | VARCHAR(20) | - | Contact phone |
| `address` | TEXT | - | Business address |
| `notes` | TEXT | - | Internal notes |
| `status` | VARCHAR(20) | DEFAULT 'active', CHECK IN ('active', 'inactive') | Supplier status |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Creation timestamp |
| `updated_at` | TIMESTAMP | DEFAULT NOW() | Last update timestamp |

**SQL Definition:**
```sql
CREATE TABLE suppliers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    contact_person VARCHAR(100),
    email VARCHAR(100),
    phone VARCHAR(20),
    address TEXT,
    notes TEXT,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

---

### 2.4 stock_transactions

Records all inventory movements (stock in/out).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | SERIAL | PRIMARY KEY | Auto-incrementing identifier |
| `product_id` | INTEGER | NOT NULL, FK → products(id), ON DELETE RESTRICT | Product reference |
| `type` | VARCHAR(10) | NOT NULL, CHECK IN ('IN', 'OUT') | Transaction type |
| `quantity` | INTEGER | NOT NULL, CHECK (> 0) | Transaction quantity |
| `supplier_id` | INTEGER | FK → suppliers(id), ON DELETE SET NULL | Supplier (for IN) |
| `reason` | VARCHAR(50) | - | Reason (for OUT): Sale, Wastage, etc. |
| `unit_cost` | DECIMAL(10,2) | - | Cost per unit (for IN) |
| `reference_no` | VARCHAR(100) | - | PO/Invoice number |
| `notes` | TEXT | - | Additional notes |
| `transaction_date` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Transaction timestamp |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Record creation timestamp |

**SQL Definition:**
```sql
CREATE TABLE stock_transactions (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    type VARCHAR(10) NOT NULL CHECK (type IN ('IN', 'OUT')),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    supplier_id INTEGER REFERENCES suppliers(id) ON DELETE SET NULL,
    reason VARCHAR(50),
    unit_cost DECIMAL(10, 2),
    reference_no VARCHAR(100),
    notes TEXT,
    transaction_date TIMESTAMP NOT NULL DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);
```

**Transaction Types:**
- **IN:** Stock received from suppliers or returns
- **OUT:** Stock issued for sales, production, wastage

**OUT Reasons:**
- `Sale` - Sold to customer
- `Production Use` - Used in manufacturing
- `Wastage` - Damaged/expired
- `Return` - Returned to supplier
- `Other` - Miscellaneous

---

## 3. Indexes

### 3.1 Index Definitions

| Table | Index Name | Column(s) | Purpose |
|-------|-----------|-----------|---------|
| categories | `categories_name_idx` | name | Fast category lookup by name |
| products | `products_sku_idx` | sku | Fast product lookup by SKU |
| products | `products_category_id_idx` | category_id | Filter products by category |
| products | `products_deleted_at_idx` | deleted_at | Exclude soft-deleted products |
| products | `products_quantity_idx` | quantity | Low stock queries |
| suppliers | `suppliers_name_idx` | name | Supplier search |
| suppliers | `suppliers_status_idx` | status | Filter by active/inactive |
| stock_transactions | `stock_transactions_product_id_idx` | product_id | Transaction history by product |
| stock_transactions | `stock_transactions_type_idx` | type | Filter IN/OUT transactions |
| stock_transactions | `stock_transactions_transaction_date_idx` | transaction_date | Date range queries |
| stock_transactions | `stock_transactions_supplier_id_idx` | supplier_id | Transactions by supplier |

### 3.2 Index SQL

```sql
-- Categories
CREATE INDEX categories_name_idx ON categories(name);

-- Products
CREATE INDEX products_sku_idx ON products(sku);
CREATE INDEX products_category_id_idx ON products(category_id);
CREATE INDEX products_deleted_at_idx ON products(deleted_at);
CREATE INDEX products_quantity_idx ON products(quantity);

-- Suppliers
CREATE INDEX suppliers_name_idx ON suppliers(name);
CREATE INDEX suppliers_status_idx ON suppliers(status);

-- Stock Transactions
CREATE INDEX stock_transactions_product_id_idx ON stock_transactions(product_id);
CREATE INDEX stock_transactions_type_idx ON stock_transactions(type);
CREATE INDEX stock_transactions_transaction_date_idx ON stock_transactions(transaction_date);
CREATE INDEX stock_transactions_supplier_id_idx ON stock_transactions(supplier_id);
```

### 3.3 Composite Index Recommendations

For frequently used query patterns:

```sql
-- Products: Active products sorted by name in a category
CREATE INDEX products_active_category_name_idx
ON products(category_id, name)
WHERE deleted_at IS NULL;

-- Stock Transactions: Recent transactions by type
CREATE INDEX stock_transactions_date_type_idx
ON stock_transactions(transaction_date DESC, type);

-- Products: Low stock alert query
CREATE INDEX products_low_stock_idx
ON products(quantity, min_stock_level)
WHERE deleted_at IS NULL;
```

---

## 4. Foreign Key Relationships

### 4.1 Relationship Rules

```mermaid
flowchart LR
    subgraph Relationships
        A[categories] -->|"1:N"| B[products]
        B -->|"1:N"| C[stock_transactions]
        D[suppliers] -->|"1:N"| C
    end

    subgraph "Delete Behavior"
        A1["DELETE category"] -->|"SET NULL"| B1["product.category_id = NULL"]
        B2["DELETE product"] -->|"RESTRICT"| C1["Blocked if has transactions"]
        D1["DELETE supplier"] -->|"SET NULL"| C2["transaction.supplier_id = NULL"]
    end
```

### 4.2 Referential Integrity

| Parent Table | Child Table | Foreign Key | On Delete | On Update |
|--------------|-------------|-------------|-----------|-----------|
| categories | products | category_id | SET NULL | CASCADE |
| products | stock_transactions | product_id | RESTRICT | CASCADE |
| suppliers | stock_transactions | supplier_id | SET NULL | CASCADE |

### 4.3 Constraint Explanations

1. **products.category_id → categories.id (SET NULL)**
   - If a category is deleted, products remain but lose their category assignment
   - Prevents orphaned products

2. **stock_transactions.product_id → products.id (RESTRICT)**
   - Cannot delete a product that has transaction history
   - Use soft delete (`deleted_at`) instead
   - Maintains audit trail integrity

3. **stock_transactions.supplier_id → suppliers.id (SET NULL)**
   - If a supplier is deleted, transaction history is preserved
   - Supplier reference becomes NULL

---

## 5. Drizzle ORM Schema

### 5.1 Schema Definition (`db/schema.ts`)

```typescript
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
```

### 5.2 Type Inference

```typescript
// Infer types from schema
import { InferSelectModel, InferInsertModel } from 'drizzle-orm'
import { products, categories, suppliers, stockTransactions } from './schema'

// Select types (for query results)
export type Product = InferSelectModel<typeof products>
export type Category = InferSelectModel<typeof categories>
export type Supplier = InferSelectModel<typeof suppliers>
export type StockTransaction = InferSelectModel<typeof stockTransactions>

// Insert types (for create operations)
export type NewProduct = InferInsertModel<typeof products>
export type NewCategory = InferInsertModel<typeof categories>
export type NewSupplier = InferInsertModel<typeof suppliers>
export type NewStockTransaction = InferInsertModel<typeof stockTransactions>
```

---

## 6. Sample Queries

### 6.1 Basic CRUD Operations

#### Create Product
```typescript
import { db } from '@/db'
import { products } from '@/db/schema'

const newProduct = await db.insert(products).values({
  sku: 'SKU-001',
  name: 'Widget A',
  categoryId: 1,
  quantity: 100,
  unitPrice: '29.99',
  minStockLevel: 10,
  unitOfMeasure: 'pieces',
}).returning()
```

#### Read Products with Category
```typescript
import { eq, isNull } from 'drizzle-orm'
import { db } from '@/db'
import { products, categories } from '@/db/schema'

const productList = await db
  .select({
    id: products.id,
    sku: products.sku,
    name: products.name,
    quantity: products.quantity,
    unitPrice: products.unitPrice,
    categoryName: categories.name,
  })
  .from(products)
  .leftJoin(categories, eq(products.categoryId, categories.id))
  .where(isNull(products.deletedAt))
```

#### Update Product
```typescript
import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { products } from '@/db/schema'

await db
  .update(products)
  .set({
    name: 'Updated Widget A',
    unitPrice: '34.99',
    updatedAt: new Date(),
  })
  .where(eq(products.id, 1))
```

#### Soft Delete Product
```typescript
import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { products } from '@/db/schema'

await db
  .update(products)
  .set({ deletedAt: new Date() })
  .where(eq(products.id, 1))
```

---

### 6.2 Search and Filter

#### Search Products by Name or SKU
```typescript
import { or, ilike, isNull } from 'drizzle-orm'
import { db } from '@/db'
import { products } from '@/db/schema'

const searchTerm = 'widget'

const results = await db
  .select()
  .from(products)
  .where(
    and(
      isNull(products.deletedAt),
      or(
        ilike(products.name, `%${searchTerm}%`),
        ilike(products.sku, `%${searchTerm}%`)
      )
    )
  )
```

#### Filter by Stock Status
```typescript
import { eq, gt, lte, and, isNull } from 'drizzle-orm'
import { db } from '@/db'
import { products } from '@/db/schema'

// Out of stock
const outOfStock = await db
  .select()
  .from(products)
  .where(
    and(
      isNull(products.deletedAt),
      eq(products.quantity, 0)
    )
  )

// Low stock
const lowStock = await db
  .select()
  .from(products)
  .where(
    and(
      isNull(products.deletedAt),
      gt(products.quantity, 0),
      lte(products.quantity, products.minStockLevel)
    )
  )

// In stock
const inStock = await db
  .select()
  .from(products)
  .where(
    and(
      isNull(products.deletedAt),
      gt(products.quantity, products.minStockLevel)
    )
  )
```

---

### 6.3 Stock Transactions

#### Record Stock In
```typescript
import { eq, sql } from 'drizzle-orm'
import { db } from '@/db'
import { products, stockTransactions } from '@/db/schema'

await db.transaction(async (tx) => {
  // 1. Create transaction record
  await tx.insert(stockTransactions).values({
    productId: 1,
    type: 'IN',
    quantity: 50,
    supplierId: 1,
    unitCost: '25.00',
    referenceNo: 'PO-2024-001',
    transactionDate: new Date(),
  })

  // 2. Update product quantity
  await tx
    .update(products)
    .set({
      quantity: sql`${products.quantity} + 50`,
      updatedAt: new Date(),
    })
    .where(eq(products.id, 1))
})
```

#### Record Stock Out
```typescript
import { eq, sql } from 'drizzle-orm'
import { db } from '@/db'
import { products, stockTransactions } from '@/db/schema'

const productId = 1
const outQuantity = 10

// First check available stock
const [product] = await db
  .select({ quantity: products.quantity })
  .from(products)
  .where(eq(products.id, productId))

if (product.quantity < outQuantity) {
  throw new Error('Insufficient stock')
}

await db.transaction(async (tx) => {
  // 1. Create transaction record
  await tx.insert(stockTransactions).values({
    productId,
    type: 'OUT',
    quantity: outQuantity,
    reason: 'Sale',
    referenceNo: 'INV-2024-001',
    transactionDate: new Date(),
  })

  // 2. Update product quantity
  await tx
    .update(products)
    .set({
      quantity: sql`${products.quantity} - ${outQuantity}`,
      updatedAt: new Date(),
    })
    .where(eq(products.id, productId))
})
```

#### Get Transaction History
```typescript
import { eq, desc, between, and } from 'drizzle-orm'
import { db } from '@/db'
import { stockTransactions, products, suppliers } from '@/db/schema'

const startDate = new Date('2024-01-01')
const endDate = new Date('2024-12-31')

const transactions = await db
  .select({
    id: stockTransactions.id,
    type: stockTransactions.type,
    quantity: stockTransactions.quantity,
    transactionDate: stockTransactions.transactionDate,
    productName: products.name,
    productSku: products.sku,
    supplierName: suppliers.name,
    reason: stockTransactions.reason,
    referenceNo: stockTransactions.referenceNo,
  })
  .from(stockTransactions)
  .innerJoin(products, eq(stockTransactions.productId, products.id))
  .leftJoin(suppliers, eq(stockTransactions.supplierId, suppliers.id))
  .where(
    between(stockTransactions.transactionDate, startDate, endDate)
  )
  .orderBy(desc(stockTransactions.transactionDate))
  .limit(20)
```

---

### 6.4 Dashboard Aggregations

#### Get Dashboard Statistics
```typescript
import { sql, isNull } from 'drizzle-orm'
import { db } from '@/db'
import { products } from '@/db/schema'

const [stats] = await db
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
```

#### Get Stock Movement by Date
```typescript
import { sql, between, eq } from 'drizzle-orm'
import { db } from '@/db'
import { stockTransactions } from '@/db/schema'

const last30Days = new Date()
last30Days.setDate(last30Days.getDate() - 30)

const movements = await db
  .select({
    date: sql<string>`date(${stockTransactions.transactionDate})`,
    stockIn: sql<number>`coalesce(sum(case when ${stockTransactions.type} = 'IN' then ${stockTransactions.quantity} else 0 end), 0)::int`,
    stockOut: sql<number>`coalesce(sum(case when ${stockTransactions.type} = 'OUT' then ${stockTransactions.quantity} else 0 end), 0)::int`,
  })
  .from(stockTransactions)
  .where(between(stockTransactions.transactionDate, last30Days, new Date()))
  .groupBy(sql`date(${stockTransactions.transactionDate})`)
  .orderBy(sql`date(${stockTransactions.transactionDate})`)
```

#### Get Category Distribution
```typescript
import { sql, eq, isNull } from 'drizzle-orm'
import { db } from '@/db'
import { products, categories } from '@/db/schema'

const distribution = await db
  .select({
    categoryId: categories.id,
    categoryName: categories.name,
    productCount: sql<number>`count(${products.id})::int`,
    totalQuantity: sql<number>`coalesce(sum(${products.quantity}), 0)::int`,
    totalValue: sql<number>`coalesce(sum(${products.quantity} * ${products.unitPrice}), 0)::numeric`,
  })
  .from(categories)
  .leftJoin(products, eq(products.categoryId, categories.id))
  .where(isNull(products.deletedAt))
  .groupBy(categories.id, categories.name)
  .orderBy(sql`total_value DESC`)
```

#### Get Top Products by Transaction Count
```typescript
import { sql, eq, desc, between } from 'drizzle-orm'
import { db } from '@/db'
import { stockTransactions, products } from '@/db/schema'

const last30Days = new Date()
last30Days.setDate(last30Days.getDate() - 30)

const topProducts = await db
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
  .where(between(stockTransactions.transactionDate, last30Days, new Date()))
  .groupBy(products.id, products.name, products.sku)
  .orderBy(desc(sql`count(${stockTransactions.id})`))
  .limit(10)
```

---

### 6.5 Relational Queries

Using Drizzle's relational query API:

```typescript
import { db } from '@/db'

// Get product with category and recent transactions
const productWithRelations = await db.query.products.findFirst({
  where: (products, { eq }) => eq(products.id, 1),
  with: {
    category: true,
    transactions: {
      orderBy: (transactions, { desc }) => [desc(transactions.transactionDate)],
      limit: 10,
      with: {
        supplier: true,
      },
    },
  },
})

// Get supplier with transaction statistics
const supplierWithTransactions = await db.query.suppliers.findFirst({
  where: (suppliers, { eq }) => eq(suppliers.id, 1),
  with: {
    transactions: {
      with: {
        product: {
          columns: {
            id: true,
            name: true,
            sku: true,
          },
        },
      },
    },
  },
})
```

---

## 7. Migration Commands

### 7.1 Drizzle Kit CLI Commands

```bash
# Generate migration files from schema changes
npx drizzle-kit generate

# Generate migration with custom name
npx drizzle-kit generate --name=add_products_table

# Push schema directly to database (development only)
npx drizzle-kit push

# Pull existing database schema into Drizzle format
npx drizzle-kit pull

# Open Drizzle Studio (database browser)
npx drizzle-kit studio

# Check migration status
npx drizzle-kit check

# Upgrade migration folder format
npx drizzle-kit up
```

### 7.2 Drizzle Config (`drizzle.config.ts`)

```typescript
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  dialect: 'postgresql',
  schema: './db/schema.ts',
  out: './drizzle',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
  verbose: true,
  strict: true,
})
```

### 7.3 Running Migrations Programmatically

```typescript
// db/migrate.ts
import { drizzle } from 'drizzle-orm/postgres-js'
import { migrate } from 'drizzle-orm/postgres-js/migrator'
import postgres from 'postgres'

const runMigrations = async () => {
  const connection = postgres(process.env.DATABASE_URL!, { max: 1 })
  const db = drizzle(connection)

  console.log('Running migrations...')
  await migrate(db, { migrationsFolder: './drizzle' })
  console.log('Migrations completed!')

  await connection.end()
}

runMigrations().catch(console.error)
```

### 7.4 Package.json Scripts

```json
{
  "scripts": {
    "db:generate": "drizzle-kit generate",
    "db:push": "drizzle-kit push",
    "db:migrate": "tsx db/migrate.ts",
    "db:studio": "drizzle-kit studio",
    "db:seed": "tsx db/seed.ts"
  }
}
```

---

## 8. Performance Optimization

### 8.1 Query Optimization Tips

1. **Use Indexes Effectively**
   - All foreign keys are indexed
   - Frequently filtered columns have indexes
   - Use composite indexes for common query patterns

2. **Pagination**
   ```typescript
   const page = 1
   const limit = 12

   const products = await db
     .select()
     .from(products)
     .limit(limit)
     .offset((page - 1) * limit)
   ```

3. **Select Only Required Columns**
   ```typescript
   // Good - select specific columns
   const products = await db
     .select({
       id: products.id,
       name: products.name,
       quantity: products.quantity,
     })
     .from(products)

   // Avoid - selecting all columns when not needed
   const products = await db.select().from(products)
   ```

4. **Use Transactions for Atomic Operations**
   ```typescript
   await db.transaction(async (tx) => {
     // All operations in transaction
   })
   ```

### 8.2 Connection Pooling

```typescript
// db/index.ts
import postgres from 'postgres'

const conn = postgres(process.env.DATABASE_URL!, {
  max: 10,                    // Maximum connections
  idle_timeout: 20,           // Close idle connections after 20s
  connect_timeout: 10,        // Connection timeout
  prepare: false,             // Disable prepared statements for serverless
})
```

### 8.3 Query Performance Targets

| Query Type | Target Time |
|------------|-------------|
| Single row by ID | < 10ms |
| Paginated list (12 items) | < 50ms |
| Dashboard aggregations | < 500ms |
| Complex joins with filters | < 200ms |

### 8.4 Monitoring Queries

```typescript
// Enable query logging in development
const conn = postgres(process.env.DATABASE_URL!, {
  debug: (connection, query, params) => {
    console.log('Query:', query)
    console.log('Params:', params)
  },
})
```
