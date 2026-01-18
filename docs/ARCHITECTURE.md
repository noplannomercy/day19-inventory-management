# Inventory Management System - Architecture Document

## 1. System Overview

A comprehensive inventory management system for small to medium businesses to track products, manage stock levels, record transactions, and monitor supplier relationships.

### High-Level Architecture

```mermaid
graph TB
    subgraph Client["Client Layer"]
        Browser[Browser]
    end

    subgraph NextJS["Next.js 16 App Router"]
        RSC[React Server Components]
        RCC[React Client Components]
        SA[Server Actions]
        API[Route Handlers]
    end

    subgraph Data["Data Layer"]
        Drizzle[Drizzle ORM]
        PG[(PostgreSQL 16)]
    end

    Browser --> RSC
    Browser --> RCC
    RCC --> SA
    RSC --> Drizzle
    SA --> Drizzle
    API --> Drizzle
    Drizzle --> PG
```

### Key Capabilities
- Product catalog management with SKU tracking
- Real-time stock level monitoring with automated alerts
- Complete transaction history (stock in/out)
- Supplier relationship management
- Visual analytics for inventory trends

---

## 2. Tech Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| Framework | Next.js (App Router) | 16.1.3 | Server-side rendering, routing, Server Actions |
| Language | TypeScript | 5.x | Type safety across the application |
| Database | PostgreSQL | 16 | Relational data storage |
| ORM | Drizzle ORM | 0.45.1 | Type-safe database queries |
| DB Driver | postgres.js | 3.4.8 | PostgreSQL connection |
| UI Components | shadcn/ui | Latest | Accessible, customizable components |
| Styling | Tailwind CSS | 4.x | Utility-first CSS framework |
| Charts | Recharts | 3.6.0 | Data visualization |
| Date Handling | date-fns | 4.1.0 | Date formatting and manipulation |
| Validation | Zod | 4.3.5 | Runtime schema validation |
| Container | Docker | Latest | PostgreSQL development environment |

---

## 3. Folder Structure

```
day19-inventory-management/
├── app/
│   ├── page.tsx                    # Dashboard (F11, F12, F13, F15)
│   ├── layout.tsx                  # Root layout with navigation
│   ├── globals.css                 # Global styles
│   │
│   ├── products/
│   │   ├── page.tsx               # Product list with search/filter (F2)
│   │   └── [id]/
│   │       └── page.tsx           # Product detail view
│   │
│   ├── transactions/
│   │   ├── page.tsx               # Transaction history (F8)
│   │   └── stats/
│   │       └── page.tsx           # Transaction statistics (F9)
│   │
│   ├── suppliers/
│   │   └── page.tsx               # Supplier management (F10)
│   │
│   ├── categories/
│   │   └── page.tsx               # Category management
│   │
│   └── actions/                    # Server Actions
│       ├── products.ts            # Product CRUD actions
│       ├── transactions.ts        # Stock in/out actions
│       ├── suppliers.ts           # Supplier CRUD actions
│       └── categories.ts          # Category CRUD actions
│
├── components/
│   ├── ui/                        # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   ├── input.tsx
│   │   ├── select.tsx
│   │   ├── table.tsx
│   │   ├── badge.tsx
│   │   ├── toast.tsx
│   │   └── ...
│   │
│   ├── products/                  # Product-specific components
│   │   ├── product-card.tsx
│   │   ├── product-form.tsx
│   │   ├── product-filters.tsx
│   │   └── product-table.tsx
│   │
│   ├── transactions/              # Transaction components
│   │   ├── stock-in-form.tsx
│   │   ├── stock-out-form.tsx
│   │   ├── transaction-list.tsx
│   │   └── transaction-filters.tsx
│   │
│   ├── dashboard/                 # Dashboard widgets
│   │   ├── metrics-cards.tsx
│   │   ├── low-stock-panel.tsx
│   │   ├── recent-transactions.tsx
│   │   └── charts/
│   │       ├── stock-movement-chart.tsx
│   │       ├── category-pie-chart.tsx
│   │       └── top-products-chart.tsx
│   │
│   └── shared/                    # Shared components
│       ├── navigation.tsx
│       ├── search-input.tsx
│       ├── pagination.tsx
│       ├── loading-skeleton.tsx
│       └── empty-state.tsx
│
├── db/
│   ├── index.ts                   # Database connection singleton
│   ├── schema.ts                  # Drizzle schema definitions
│   └── queries/                   # Reusable query functions
│       ├── products.ts
│       ├── transactions.ts
│       ├── suppliers.ts
│       ├── categories.ts
│       └── dashboard.ts           # Aggregation queries
│
├── lib/
│   ├── utils.ts                   # Utility functions (cn, formatCurrency)
│   └── validations/               # Zod validation schemas
│       ├── products.ts
│       ├── transactions.ts
│       └── suppliers.ts
│
├── types/
│   └── index.ts                   # Shared TypeScript types
│
├── drizzle.config.ts              # Drizzle Kit configuration
├── env.local                      # Environment variables
└── package.json
```

---

## 4. Data Flow Diagrams

### 4.1 Page Request Flow (Server Components)

```mermaid
sequenceDiagram
    participant Browser
    participant RSC as Server Component
    participant Query as db/queries
    participant Drizzle
    participant DB as PostgreSQL

    Browser->>RSC: HTTP Request
    RSC->>Query: Call query function
    Query->>Drizzle: Execute query
    Drizzle->>DB: SQL Query
    DB-->>Drizzle: Result rows
    Drizzle-->>Query: Typed data
    Query-->>RSC: Data
    RSC-->>Browser: Rendered HTML
```

### 4.2 Mutation Flow (Server Actions)

```mermaid
sequenceDiagram
    participant Form as Client Form
    participant Action as Server Action
    participant Zod as Zod Validation
    participant Query as db/queries
    participant DB as PostgreSQL
    participant Cache as Next.js Cache

    Form->>Action: FormData
    Action->>Zod: Validate input
    alt Validation Failed
        Zod-->>Action: Validation errors
        Action-->>Form: Return errors
    else Validation Passed
        Zod-->>Action: Validated data
        Action->>Query: Execute mutation
        Query->>DB: INSERT/UPDATE/DELETE
        DB-->>Query: Result
        Query-->>Action: Success
        Action->>Cache: revalidatePath()
        Action-->>Form: Success response
    end
```

### 4.3 Dashboard Data Aggregation

```mermaid
flowchart LR
    subgraph Queries["Parallel Queries"]
        Q1[Total Products]
        Q2[Stock Value]
        Q3[Low Stock Count]
        Q4[Recent Transactions]
        Q5[Category Stats]
    end

    subgraph Aggregation["Dashboard Page"]
        RSC[Server Component]
    end

    subgraph Display["UI Components"]
        M[Metrics Cards]
        L[Low Stock Panel]
        R[Recent Feed]
        C[Charts]
    end

    RSC --> Q1 & Q2 & Q3 & Q4 & Q5
    Q1 & Q2 & Q3 --> M
    Q3 --> L
    Q4 --> R
    Q5 --> C
```

### 4.4 Stock Transaction Flow

```mermaid
flowchart TD
    A[User initiates Stock In/Out] --> B{Transaction Type}

    B -->|Stock IN| C[Select Product]
    B -->|Stock OUT| D[Select Product]

    C --> E[Enter Quantity + Supplier]
    D --> F[Enter Quantity + Reason]

    F --> G{Quantity <= Current Stock?}
    G -->|No| H[Show Error: Insufficient Stock]
    G -->|Yes| I[Validate Input]

    E --> I
    I --> J[Create Transaction Record]
    J --> K[Update Product Quantity]
    K --> L{Stock <= Min Level?}
    L -->|Yes| M[Trigger Low Stock Alert]
    L -->|No| N[Complete]
    M --> N
```

---

## 5. Component Architecture

### 5.1 Server vs Client Components

| Component Type | Use Case | Examples |
|---------------|----------|----------|
| **Server Components** (default) | Data fetching, DB access, sensitive logic | Page components, data tables, product cards |
| **Client Components** (`'use client'`) | Interactivity, browser APIs, state | Forms, modals, charts, search inputs |

### 5.2 Component Hierarchy

```mermaid
graph TD
    subgraph Server["Server Components"]
        Layout[RootLayout]
        Page[Page Components]
        DataTable[Data Tables]
        Cards[Product/Stat Cards]
    end

    subgraph Client["Client Components"]
        Nav[Navigation with state]
        Forms[Form Components]
        Modals[Dialog/Modal]
        Charts[Recharts Components]
        Search[Search with debounce]
    end

    Layout --> Page
    Page --> DataTable
    Page --> Cards
    Page --> Modals
    Page --> Charts
    Layout --> Nav
    Modals --> Forms
    Page --> Search
```

### 5.3 Form Handling Pattern

```typescript
// components/products/product-form.tsx
'use client'

import { useActionState } from 'react'
import { createProduct } from '@/app/actions/products'

export function ProductForm() {
  const [state, formAction, isPending] = useActionState(createProduct, null)

  return (
    <form action={formAction}>
      {/* Form fields */}
      {state?.errors && <ErrorDisplay errors={state.errors} />}
      <Button type="submit" disabled={isPending}>
        {isPending ? 'Saving...' : 'Save Product'}
      </Button>
    </form>
  )
}
```

### 5.4 Chart Components (Client-Only)

```typescript
// components/dashboard/charts/stock-movement-chart.tsx
'use client'

import { LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts'

export function StockMovementChart({ data }: { data: ChartData[] }) {
  return (
    <LineChart data={data}>
      <XAxis dataKey="date" />
      <YAxis />
      <Tooltip />
      <Line type="monotone" dataKey="stockIn" stroke="#10b981" />
      <Line type="monotone" dataKey="stockOut" stroke="#ef4444" />
    </LineChart>
  )
}
```

---

## 6. Server Actions Structure

### 6.1 Location & Organization

Server Actions are co-located in `app/actions/` directory, organized by domain:

```
app/actions/
├── products.ts      # createProduct, updateProduct, deleteProduct
├── transactions.ts  # stockIn, stockOut
├── suppliers.ts     # createSupplier, updateSupplier, deleteSupplier
└── categories.ts    # createCategory, updateCategory, deleteCategory
```

### 6.2 Server Action Pattern

```typescript
// app/actions/products.ts
'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { db } from '@/db'
import { products } from '@/db/schema'
import { productSchema } from '@/lib/validations/products'

type ActionState = {
  errors?: Record<string, string[]>
  message?: string
} | null

export async function createProduct(
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  // 1. Parse and validate input
  const validatedFields = productSchema.safeParse({
    sku: formData.get('sku'),
    name: formData.get('name'),
    categoryId: formData.get('categoryId'),
    quantity: Number(formData.get('quantity')),
    unitPrice: formData.get('unitPrice'),
    minStockLevel: Number(formData.get('minStockLevel')),
    description: formData.get('description'),
    unitOfMeasure: formData.get('unitOfMeasure'),
  })

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    }
  }

  // 2. Perform database operation
  try {
    await db.insert(products).values(validatedFields.data)
  } catch (error) {
    return { message: 'Database error: Failed to create product.' }
  }

  // 3. Revalidate cache and redirect
  revalidatePath('/products')
  return { message: 'Product created successfully.' }
}
```

### 6.3 Transaction Action with Stock Update

```typescript
// app/actions/transactions.ts
'use server'

import { revalidatePath } from 'next/cache'
import { eq, sql } from 'drizzle-orm'
import { db } from '@/db'
import { products, stockTransactions } from '@/db/schema'

export async function stockIn(prevState: ActionState, formData: FormData) {
  const productId = Number(formData.get('productId'))
  const quantity = Number(formData.get('quantity'))
  const supplierId = formData.get('supplierId')

  // Validate quantity > 0
  if (quantity <= 0) {
    return { errors: { quantity: ['Quantity must be positive'] } }
  }

  try {
    // Use transaction for atomic operation
    await db.transaction(async (tx) => {
      // 1. Create transaction record
      await tx.insert(stockTransactions).values({
        productId,
        type: 'IN',
        quantity,
        supplierId: supplierId ? Number(supplierId) : null,
        transactionDate: new Date(),
      })

      // 2. Update product quantity
      await tx
        .update(products)
        .set({
          quantity: sql`${products.quantity} + ${quantity}`,
          updatedAt: new Date(),
        })
        .where(eq(products.id, productId))
    })
  } catch (error) {
    return { message: 'Failed to record stock in.' }
  }

  revalidatePath('/products')
  revalidatePath('/transactions')
  revalidatePath('/')
  return { message: 'Stock updated successfully.' }
}
```

---

## 7. Database Connection Patterns

### 7.1 Connection Singleton

```typescript
// db/index.ts
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

const connectionString = process.env.DATABASE_URL!

// Singleton pattern for connection pooling
const globalForDb = globalThis as unknown as {
  conn: postgres.Sql | undefined
}

const conn = globalForDb.conn ?? postgres(connectionString)

if (process.env.NODE_ENV !== 'production') {
  globalForDb.conn = conn
}

export const db = drizzle(conn, { schema })
```

### 7.2 Schema Definitions

```typescript
// db/schema.ts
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

// Categories Table
export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).unique().notNull(),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => [
  index('categories_name_idx').on(table.name),
])

// Products Table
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

// Suppliers Table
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
])

// Stock Transactions Table
export const stockTransactions = pgTable('stock_transactions', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull().references(() => products.id, {
    onDelete: 'restrict',
  }),
  type: varchar('type', { length: 10 }).notNull(), // 'IN' | 'OUT'
  quantity: integer('quantity').notNull(),
  supplierId: integer('supplier_id').references(() => suppliers.id, {
    onDelete: 'set null',
  }),
  reason: varchar('reason', { length: 50 }), // For OUT transactions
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

// Relations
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

### 7.3 Drizzle Kit Configuration

```typescript
// drizzle.config.ts
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  dialect: 'postgresql',
  schema: './db/schema.ts',
  out: './drizzle',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
})
```

### 7.4 Query Functions Pattern

```typescript
// db/queries/products.ts
import { eq, ilike, and, or, isNull, lte, gt, desc, asc, sql } from 'drizzle-orm'
import { db } from '@/db'
import { products, categories } from '@/db/schema'

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock'

export async function getProducts(options: {
  search?: string
  categoryId?: number
  status?: StockStatus
  sortBy?: 'name' | 'price' | 'quantity' | 'createdAt'
  sortOrder?: 'asc' | 'desc'
  page?: number
  limit?: number
}) {
  const { search, categoryId, status, sortBy = 'name', sortOrder = 'asc', page = 1, limit = 12 } = options

  const conditions = [isNull(products.deletedAt)]

  if (search) {
    conditions.push(
      or(
        ilike(products.name, `%${search}%`),
        ilike(products.sku, `%${search}%`)
      )!
    )
  }

  if (categoryId) {
    conditions.push(eq(products.categoryId, categoryId))
  }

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

  const orderColumn = {
    name: products.name,
    price: products.unitPrice,
    quantity: products.quantity,
    createdAt: products.createdAt,
  }[sortBy]

  const orderFn = sortOrder === 'desc' ? desc : asc

  return db
    .select()
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(and(...conditions))
    .orderBy(orderFn(orderColumn))
    .limit(limit)
    .offset((page - 1) * limit)
}

export async function getLowStockProducts() {
  return db
    .select()
    .from(products)
    .where(
      and(
        isNull(products.deletedAt),
        lte(products.quantity, products.minStockLevel)
      )
    )
    .orderBy(asc(products.quantity))
}

export async function getDashboardStats() {
  const [stats] = await db
    .select({
      totalProducts: sql<number>`count(*)::int`,
      totalValue: sql<number>`sum(${products.quantity} * ${products.unitPrice})::numeric`,
      lowStockCount: sql<number>`count(*) filter (where ${products.quantity} <= ${products.minStockLevel} and ${products.quantity} > 0)::int`,
      outOfStockCount: sql<number>`count(*) filter (where ${products.quantity} = 0)::int`,
    })
    .from(products)
    .where(isNull(products.deletedAt))

  return stats
}
```

---

## 8. Entity Relationship Diagram

```mermaid
erDiagram
    categories ||--o{ products : contains
    products ||--o{ stock_transactions : has
    suppliers ||--o{ stock_transactions : supplies

    categories {
        serial id PK
        varchar name UK
        text description
        timestamp created_at
    }

    products {
        serial id PK
        varchar sku UK
        varchar name
        text description
        integer category_id FK
        integer quantity
        decimal unit_price
        integer min_stock_level
        varchar unit_of_measure
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }

    suppliers {
        serial id PK
        varchar name
        varchar contact_person
        varchar email
        varchar phone
        text address
        text notes
        varchar status
        timestamp created_at
        timestamp updated_at
    }

    stock_transactions {
        serial id PK
        integer product_id FK
        varchar type
        integer quantity
        integer supplier_id FK
        varchar reason
        decimal unit_cost
        varchar reference_no
        text notes
        timestamp transaction_date
        timestamp created_at
    }
```

---

## 9. Environment Configuration

```bash
# .env.local
DATABASE_URL=postgresql://user:password@localhost:5432/inventory
```

### Docker Compose for Local Development

```yaml
# docker-compose.yml
services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_USER: budget
      POSTGRES_PASSWORD: budget123
      POSTGRES_DB: inventory
    ports:
      - '5432:5432'
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

---

## 10. Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| Server Components by default | Reduces client bundle, enables direct DB access |
| Server Actions for mutations | Type-safe, progressive enhancement, no API routes needed |
| Drizzle ORM | Lightweight, type-safe, SQL-like syntax |
| Soft delete for products | Preserve transaction history integrity |
| postgres.js driver | Lightweight, serverless-friendly |
| Zod for validation | Runtime type safety, integrates with Server Actions |
| shadcn/ui | Accessible, customizable, copy-paste components |
| Recharts with dynamic import | Avoid SSR issues with charts |
