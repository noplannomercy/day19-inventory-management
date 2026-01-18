# Inventory Management System - Implementation Plan

## Level 2.5 Documentation

This document provides **specific file names**, **function names**, and **core logic patterns** while allowing AI autonomy in implementation details.

---

## Phase 1: Project Setup & Dependencies

### Goal
Configure development environment, install dependencies, and set up Drizzle ORM configuration.

### Files to Create/Modify

| File | Purpose | Core Pattern |
|------|---------|--------------|
| `package.json` | Add db scripts | `"db:generate"`, `"db:push"`, `"db:studio"` |
| `.env.local` | Environment variables | `DATABASE_URL=postgresql://...` |
| `drizzle.config.ts` | Drizzle Kit config | `defineConfig({ dialect: 'postgresql', schema: './db/schema.ts' })` |
| `docker-compose.yml` | PostgreSQL container | `postgres:16` image, port 5432 |
| `components.json` | shadcn/ui config | `npx shadcn@latest init` |
| `lib/utils.ts` | Utility functions | `cn()` for className merging |

### Implementation Details

**shadcn/ui Setup (REQUIRED):**
```bash
npx shadcn@latest init
# Select: New York style, Zinc color, CSS variables: yes

# Install required components:
npx shadcn@latest add button card dialog input select table badge toast tabs
npx shadcn@latest add dropdown-menu popover calendar alert checkbox label skeleton
```

**package.json scripts:**
```json
"db:generate": "drizzle-kit generate",
"db:push": "drizzle-kit push",
"db:studio": "drizzle-kit studio"
```

**drizzle.config.ts pattern:**
- `dialect: 'postgresql'`
- `schema: './db/schema.ts'`
- `out: './drizzle'`
- `dbCredentials.url` from env

**docker-compose.yml pattern:**
- Service: `postgres`
- Image: `postgres:16`
- Env: `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`
- Volume: `postgres_data`

### Verification Checklist
- [ ] `docker compose up -d` starts PostgreSQL
- [ ] `.env.local` contains valid `DATABASE_URL`
- [ ] `npx drizzle-kit studio` opens without errors
- [ ] `npm run build` passes

---

## Phase 2: Database Schema & Connection

### Goal
Create Drizzle schema with 4 tables, indexes, constraints, and establish database connection singleton.

### Files to Create/Modify

| File | Purpose | Core Pattern |
|------|---------|--------------|
| `db/schema.ts` | Table definitions | `pgTable()` with indexes, checks, relations |
| `db/index.ts` | Connection singleton | Global singleton pattern for dev HMR |
| `types/index.ts` | Type exports | `InferSelectModel`, `InferInsertModel` |

### Implementation Details

**db/schema.ts - Tables:**

| Table | Columns | Indexes | Constraints |
|-------|---------|---------|-------------|
| `categories` | id, name, description, createdAt | `name_idx` | name UNIQUE |
| `products` | id, sku, name, description, categoryId, quantity, unitPrice, minStockLevel, unitOfMeasure, createdAt, updatedAt, deletedAt | `sku_idx`, `category_id_idx`, `deleted_at_idx`, `quantity_idx` | sku UNIQUE, quantity >= 0, unitPrice >= 0 |
| `suppliers` | id, name, contactPerson, email, phone, address, notes, status, createdAt, updatedAt | `name_idx`, `status_idx` | status IN ('active', 'inactive') |
| `stockTransactions` | id, productId, type, quantity, supplierId, reason, unitCost, referenceNo, notes, transactionDate, createdAt | `product_id_idx`, `type_idx`, `transaction_date_idx`, `supplier_id_idx` | quantity > 0, type IN ('IN', 'OUT') |

**db/schema.ts - Relations:**
```typescript
categoriesRelations: categories → many(products)
productsRelations: products → one(categories), many(stockTransactions)
suppliersRelations: suppliers → many(stockTransactions)
stockTransactionsRelations: stockTransactions → one(products), one(suppliers)
```

**db/index.ts pattern:**
```typescript
const globalForDb = globalThis as unknown as { conn: postgres.Sql | undefined }
const conn = globalForDb.conn ?? postgres(process.env.DATABASE_URL!)
if (process.env.NODE_ENV !== 'production') globalForDb.conn = conn
export const db = drizzle(conn, { schema })
```

**types/index.ts exports:**
- `Product`, `Category`, `Supplier`, `StockTransaction` (select types)
- `NewProduct`, `NewCategory`, `NewSupplier`, `NewStockTransaction` (insert types)

### Verification Checklist
- [ ] `npx drizzle-kit push` creates all tables
- [ ] `npx drizzle-kit studio` shows 4 tables with correct columns
- [ ] All indexes visible in database
- [ ] Foreign key relationships work (test with sample data)
- [ ] `npm run build` passes

---

## Phase 3: Query Functions

### Goal
Create reusable query functions separated from Server Actions. These are READ-ONLY operations.

### Files to Create/Modify

| File | Purpose | Functions |
|------|---------|-----------|
| `db/queries/products.ts` | Product queries | `getProducts`, `getProductById`, `getLowStockProducts`, `getOutOfStockProducts`, `getAlertProducts`, `getProductCount` |
| `db/queries/transactions.ts` | Transaction queries | `getTransactions`, `getRecentTransactions`, `getTransactionStats` |
| `db/queries/suppliers.ts` | Supplier queries | `getSuppliers`, `getActiveSuppliers`, `getSupplierById` |
| `db/queries/categories.ts` | Category queries | `getCategories`, `getCategoryById` |
| `db/queries/dashboard.ts` | Dashboard aggregations | `getDashboardStats`, `getStockMovements`, `getCategoryDistribution`, `getTopProducts` |

### Implementation Details

**db/queries/products.ts:**

| Function | Parameters | Returns | Pattern |
|----------|------------|---------|---------|
| `getProducts` | `{ search?, categoryId?, status?, sortBy?, sortOrder?, page?, limit? }` | `Product[]` with category | `leftJoin`, `ilike`, `and()`, `isNull(deletedAt)` |
| `getProductById` | `id: number` | `Product \| undefined` | `eq(products.id, id)`, `isNull(deletedAt)` |
| `getLowStockProducts` | - | `Product[]` | `and(gt(quantity, 0), lte(quantity, minStockLevel))` |
| `getOutOfStockProducts` | - | `Product[]` | `eq(quantity, 0)` |
| `getAlertProducts` | - | `Product[]` | `lte(quantity, minStockLevel)` (includes qty=0 AND low stock) |
| `getProductCount` | `filters?` | `number` | `count(*)` with filters |

**Stock status filter logic:**
```typescript
'out_of_stock': eq(quantity, 0)
'low_stock': and(gt(quantity, 0), lte(quantity, minStockLevel))
'in_stock': gt(quantity, minStockLevel)
```

**Alert query usage (F12 Dashboard):**
- Use `getAlertProducts()` for dashboard "재고 부족 상품" panel (shows BOTH out-of-stock AND low stock)
- Use `getOutOfStockProducts()` for "Out of Stock" count metric
- Use `getLowStockProducts()` for "Low Stock" count metric (excludes out-of-stock)

**db/queries/transactions.ts:**

| Function | Parameters | Returns | Pattern |
|----------|------------|---------|---------|
| `getTransactions` | `{ type?, productId?, supplierId?, startDate?, endDate?, page?, limit? }` | `Transaction[]` with product, supplier | `innerJoin`, `leftJoin`, `between` |
| `getRecentTransactions` | `limit?: number` | `Transaction[]` | `desc(transactionDate)`, `limit(10)` |
| `getTransactionStats` | `{ startDate, endDate }` | `{ totalIn, totalOut, netChange }` | `sum(case when...)` |

**db/queries/dashboard.ts:**

| Function | Returns | SQL Pattern |
|----------|---------|-------------|
| `getDashboardStats` | `{ totalProducts, totalValue, lowStockCount, outOfStockCount }` | `count(*)`, `sum(quantity * unitPrice)`, `count(*) filter(where...)` |
| `getStockMovements` | `{ date, stockIn, stockOut }[]` | `group by date()`, `sum(case when type='IN'...)` |
| `getCategoryDistribution` | `{ categoryName, productCount, totalValue }[]` | `leftJoin`, `groupBy`, `sum()` |
| `getTopProducts` | `{ productName, transactionCount }[]` | `groupBy`, `count()`, `orderBy desc`, `limit(10)` |

### Verification Checklist
- [ ] All query functions export correctly
- [ ] Queries include `isNull(products.deletedAt)` filter
- [ ] Pagination works with `limit` and `offset`
- [ ] Joins return related data correctly
- [ ] `npm run build` passes

---

## Phase 4: Server Actions (with TDD)

### Goal
Create Server Actions for mutations with Zod validation. **TDD is MANDATORY for this phase.**

### Files to Create/Modify

| File | Purpose | Functions |
|------|---------|-----------|
| `lib/validations/products.ts` | Zod schemas | `productSchema`, `updateProductSchema` |
| `lib/validations/transactions.ts` | Zod schemas | `stockInSchema`, `stockOutSchema` |
| `lib/validations/suppliers.ts` | Zod schemas | `supplierSchema` |
| `lib/validations/categories.ts` | Zod schemas | `categorySchema` |
| `app/actions/products.ts` | Product CRUD | `createProduct`, `updateProduct`, `deleteProduct` |
| `app/actions/transactions.ts` | Stock operations | `stockIn`, `stockOut` |
| `app/actions/suppliers.ts` | Supplier CRUD | `createSupplier`, `updateSupplier`, `deleteSupplier` |
| `app/actions/categories.ts` | Category CRUD | `createCategory`, `updateCategory`, `deleteCategory` |
| `__tests__/actions/products.test.ts` | Product action tests | TDD tests for product CRUD |
| `__tests__/actions/transactions.test.ts` | Transaction action tests | TDD tests for stockIn/stockOut |
| `__tests__/actions/suppliers.test.ts` | Supplier action tests | TDD tests for supplier CRUD |
| `__tests__/actions/categories.test.ts` | Category action tests | TDD tests for category CRUD |

### TDD Process (MANDATORY)

**Phase 4.1 - Write Tests FIRST:**
```
1. Create test files for each action
2. Test validation failures (invalid input)
3. Test business logic (stock availability, soft delete)
4. Test success cases
5. Run tests - ALL MUST FAIL
6. STOP - Show failing tests to user
```

**Phase 4.2 - Implement to Pass Tests:**
```
1. Implement action functions
2. DO NOT modify tests
3. Run tests after each function
4. Continue until ALL pass
```

### Implementation Details

**lib/validations/products.ts:**
```typescript
productSchema = z.object({
  sku: z.string().min(1).max(100),
  name: z.string().min(1).max(200),
  categoryId: z.coerce.number().optional(),
  quantity: z.coerce.number().min(0),
  unitPrice: z.coerce.number().positive(),
  minStockLevel: z.coerce.number().min(0),
  description: z.string().optional(),
  unitOfMeasure: z.string().max(50).optional(),
})
```

**lib/validations/transactions.ts:**
```typescript
stockInSchema = z.object({
  productId: z.coerce.number().positive(),
  quantity: z.coerce.number().positive(),
  supplierId: z.coerce.number().optional(),
  unitCost: z.coerce.number().optional(),
  referenceNo: z.string().max(100).optional(),
  notes: z.string().optional(),
})

stockOutSchema = z.object({
  productId: z.coerce.number().positive(),
  quantity: z.coerce.number().positive(),
  reason: z.enum(['Sale', 'Production Use', 'Wastage', 'Return', 'Other']),
  referenceNo: z.string().max(100).optional(),
  notes: z.string().optional(),
})
```

**lib/validations/categories.ts:**
```typescript
categorySchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional(),
})
```

**app/actions/products.ts:**

| Function | Signature | Pattern |
|----------|-----------|---------|
| `createProduct` | `(prevState, formData) => ActionState` | `safeParse` → `insert` → `revalidatePath` |
| `updateProduct` | `(id, prevState, formData) => ActionState` | Use `.bind(null, id)` with `useActionState` |
| `deleteProduct` | `(id) => ActionState` | Check transactions → soft delete if has history, hard delete if none |

**updateProduct with .bind() pattern (IMPORTANT):**
```typescript
// Server Action - app/actions/products.ts
'use server'
export async function updateProduct(
  id: number,
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const result = updateProductSchema.safeParse(Object.fromEntries(formData))
  if (!result.success) return { errors: result.error.flatten().fieldErrors }
  // ... update logic
}

// Client Component - use .bind() to pass id
'use client'
const updateProductWithId = updateProduct.bind(null, product.id)
const [state, formAction, pending] = useActionState(updateProductWithId, null)
```

**app/actions/transactions.ts:**

| Function | Signature | Critical Logic |
|----------|-----------|----------------|
| `stockIn` | `(prevState, formData) => ActionState` | `db.transaction()`: insert transaction + update quantity |
| `stockOut` | `(prevState, formData) => ActionState` | Check availability FIRST → `db.transaction()` if sufficient |

**Stock Out validation (CRITICAL):**
```typescript
// 1. Validate input
const result = stockOutSchema.safeParse(...)
if (!result.success) return { errors: ... }

// 2. CHECK STOCK AVAILABILITY - REQUIRED!
const [product] = await db.select({ quantity }).from(products).where(eq(id, productId))
if (!product || product.quantity < quantity) {
  return { errors: { quantity: ['Insufficient stock'] } }
}

// 3. Execute transaction
await db.transaction(async (tx) => {
  await tx.insert(stockTransactions).values({ type: 'OUT', ... })
  await tx.update(products).set({ quantity: sql`quantity - ${qty}` })
})

// 4. Revalidate
revalidatePath('/')
revalidatePath('/products')
revalidatePath('/transactions')
```

**ActionState type:**
```typescript
type ActionState = {
  errors?: Record<string, string[]>
  message?: string
} | null
```

### Verification Checklist
- [ ] All tests written FIRST (failing)
- [ ] All tests pass after implementation
- [ ] `'use server'` directive in all action files
- [ ] `revalidatePath()` called after every mutation
- [ ] Stock out prevents negative quantities
- [ ] Soft delete sets `deletedAt` timestamp
- [ ] Transactions are atomic (rollback on error)
- [ ] `npm run build` passes

---

## Phase 5: UI Components

### Goal
Create page components and reusable UI components with proper Server/Client separation.

### Files to Create/Modify

| File | Type | Purpose |
|------|------|---------|
| `app/layout.tsx` | Server | Root layout with navigation |
| `app/page.tsx` | Server | Dashboard page |
| `app/products/page.tsx` | Server | Product list page |
| `app/products/[id]/page.tsx` | Server | Product detail page |
| `app/transactions/page.tsx` | Server | Transaction history page |
| `app/transactions/stats/page.tsx` | Server | Statistics page |
| `app/suppliers/page.tsx` | Server | Supplier management page |
| `app/categories/page.tsx` | Server | Category management page |
| `components/shared/navigation.tsx` | Client | Main navigation with active state |
| `components/shared/pagination.tsx` | Client | Pagination controls |
| `components/shared/search-input.tsx` | Client | Debounced search input |
| `components/shared/empty-state.tsx` | Server | Empty state display |
| `components/products/product-card.tsx` | Server | Product card with stock badge |
| `components/products/product-form.tsx` | Client | Add/Edit product form |
| `components/products/product-filters.tsx` | Client | Filter dropdowns |
| `components/transactions/stock-in-form.tsx` | Client | Stock in form |
| `components/transactions/stock-out-form.tsx` | Client | Stock out form with validation |
| `components/transactions/transaction-list.tsx` | Server | Transaction table |
| `components/dashboard/metrics-cards.tsx` | Server | Dashboard stat cards |
| `components/dashboard/low-stock-panel.tsx` | Server | Low stock warnings |
| `components/dashboard/recent-transactions.tsx` | Server | Recent activity feed |
| `components/suppliers/supplier-form.tsx` | Client | Add/Edit supplier form |
| `components/suppliers/supplier-card.tsx` | Server | Supplier display card |
| `components/suppliers/supplier-list.tsx` | Server | Supplier table/list |
| `components/categories/category-form.tsx` | Client | Add/Edit category form |
| `components/categories/category-list.tsx` | Server | Category table/list |

### Implementation Details

**Server vs Client Decision:**

| Use Server Component | Use Client Component |
|---------------------|---------------------|
| Data fetching from DB | Forms with `useActionState` |
| Static content display | Search with debounce |
| Product cards, tables | Modals/Dialogs |
| Metrics display | Filters with state |
| No interactivity needed | Charts (Recharts) |

**app/page.tsx (Dashboard) pattern:**
```typescript
// Server Component - fetch data directly
import { getDashboardStats, getLowStockProducts, getRecentTransactions } from '@/db/queries/dashboard'

export default async function DashboardPage() {
  const [stats, lowStock, recent] = await Promise.all([
    getDashboardStats(),
    getLowStockProducts(),
    getRecentTransactions(10),
  ])

  return (
    <div>
      <MetricsCards stats={stats} />
      <LowStockPanel products={lowStock} />
      <RecentTransactions transactions={recent} />
    </div>
  )
}
```

**app/products/page.tsx pattern:**
```typescript
// Server Component with searchParams
export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string; status?: string; page?: string }>
}) {
  const params = await searchParams
  const products = await getProducts({
    search: params.search,
    categoryId: params.category ? Number(params.category) : undefined,
    status: params.status as StockStatus,
    page: params.page ? Number(params.page) : 1,
  })

  return (
    <div>
      <ProductFilters />
      <ProductGrid products={products} />
      <Pagination />
    </div>
  )
}
```

**components/products/product-form.tsx pattern:**
```typescript
'use client'

import { useActionState } from 'react'
import { createProduct } from '@/app/actions/products'

export function ProductForm({ categories }: { categories: Category[] }) {
  const [state, formAction, pending] = useActionState(createProduct, null)

  return (
    <form action={formAction}>
      {/* SKU, Name, Category, Quantity, Price, MinStock fields */}
      {state?.errors?.sku && <p className="text-red-500">{state.errors.sku}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? 'Saving...' : 'Create Product'}
      </Button>
    </form>
  )
}
```

**Stock status badge logic:**
```typescript
function getStockBadge(quantity: number, minStockLevel: number) {
  if (quantity === 0) return { label: 'Out of Stock', variant: 'destructive' }
  if (quantity <= minStockLevel) return { label: 'Low Stock', variant: 'warning' }
  return { label: 'In Stock', variant: 'success' }
}
```

**components/suppliers/supplier-form.tsx pattern:**
```typescript
'use client'
import { useActionState } from 'react'
import { createSupplier } from '@/app/actions/suppliers'

export function SupplierForm({ supplier }: { supplier?: Supplier }) {
  const action = supplier
    ? updateSupplier.bind(null, supplier.id)
    : createSupplier
  const [state, formAction, pending] = useActionState(action, null)

  return (
    <form action={formAction}>
      {/* name, contactPerson, email, phone, address, status fields */}
      {state?.errors?.name && <p className="text-red-500">{state.errors.name}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? 'Saving...' : supplier ? 'Update Supplier' : 'Create Supplier'}
      </Button>
    </form>
  )
}
```

**components/categories/category-form.tsx pattern:**
```typescript
'use client'
import { useActionState } from 'react'
import { createCategory, updateCategory } from '@/app/actions/categories'

export function CategoryForm({ category }: { category?: Category }) {
  const action = category
    ? updateCategory.bind(null, category.id)
    : createCategory
  const [state, formAction, pending] = useActionState(action, null)

  return (
    <form action={formAction}>
      <Input name="name" defaultValue={category?.name} placeholder="Category Name" />
      <Textarea name="description" defaultValue={category?.description} />
      {state?.errors?.name && <p className="text-red-500">{state.errors.name}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? 'Saving...' : category ? 'Update' : 'Create'}
      </Button>
    </form>
  )
}
```

### Verification Checklist
- [ ] All page routes accessible
- [ ] Navigation highlights active page
- [ ] Forms submit successfully
- [ ] Error messages display inline
- [ ] Loading states show during pending
- [ ] Empty states render when no data
- [ ] Pagination updates URL params
- [ ] Search filters products
- [ ] `npm run build` passes

---

## Phase 6: Charts & Visualizations

### Goal
Create chart components using Recharts with dynamic imports to prevent SSR errors.

### Files to Create/Modify

| File | Chart Type | Data |
|------|------------|------|
| `components/dashboard/charts/stock-movement-chart.tsx` | LineChart | Daily IN/OUT over 30 days |
| `components/dashboard/charts/category-pie-chart.tsx` | PieChart | Stock value by category |
| `components/dashboard/charts/top-products-chart.tsx` | BarChart | Top 10 by transaction count |
| `components/dashboard/charts/index.tsx` | Wrapper | Dynamic import wrapper |

### Implementation Details

**CRITICAL: Dynamic Import Pattern**
```typescript
// components/dashboard/charts/stock-movement-chart.tsx
'use client'

import dynamic from 'next/dynamic'
import { ResponsiveContainer } from 'recharts'

const LineChart = dynamic(() => import('recharts').then(mod => mod.LineChart), { ssr: false })
const Line = dynamic(() => import('recharts').then(mod => mod.Line), { ssr: false })
const XAxis = dynamic(() => import('recharts').then(mod => mod.XAxis), { ssr: false })
const YAxis = dynamic(() => import('recharts').then(mod => mod.YAxis), { ssr: false })
const Tooltip = dynamic(() => import('recharts').then(mod => mod.Tooltip), { ssr: false })
const Legend = dynamic(() => import('recharts').then(mod => mod.Legend), { ssr: false })

type ChartData = { date: string; stockIn: number; stockOut: number }

export function StockMovementChart({ data }: { data: ChartData[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="stockIn" stroke="#10b981" name="Stock In" />
        <Line type="monotone" dataKey="stockOut" stroke="#ef4444" name="Stock Out" />
      </LineChart>
    </ResponsiveContainer>
  )
}
```

**category-pie-chart.tsx pattern:**
```typescript
'use client'

const PieChart = dynamic(() => import('recharts').then(mod => mod.PieChart), { ssr: false })
const Pie = dynamic(() => import('recharts').then(mod => mod.Pie), { ssr: false })
const Cell = dynamic(() => import('recharts').then(mod => mod.Cell), { ssr: false })

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6']

type CategoryData = { name: string; value: number }

export function CategoryPieChart({ data }: { data: CategoryData[] }) {
  return (
    <PieChart width={400} height={300}>
      <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100}>
        {data.map((_, index) => (
          <Cell key={index} fill={COLORS[index % COLORS.length]} />
        ))}
      </Pie>
      <Tooltip />
      <Legend />
    </PieChart>
  )
}
```

**top-products-chart.tsx pattern:**
```typescript
'use client'

const BarChart = dynamic(() => import('recharts').then(mod => mod.BarChart), { ssr: false })
const Bar = dynamic(() => import('recharts').then(mod => mod.Bar), { ssr: false })

type ProductData = { name: string; transactions: number }

export function TopProductsChart({ data }: { data: ProductData[] }) {
  return (
    <BarChart data={data} width={600} height={300}>
      <XAxis dataKey="name" />
      <YAxis />
      <Tooltip />
      <Bar dataKey="transactions" fill="#3b82f6" />
    </BarChart>
  )
}
```

**Chart wrapper for dashboard:**
```typescript
// app/page.tsx or app/transactions/stats/page.tsx
import { StockMovementChart } from '@/components/dashboard/charts/stock-movement-chart'
import { getStockMovements } from '@/db/queries/dashboard'

export default async function DashboardPage() {
  const movements = await getStockMovements(30) // Last 30 days

  return (
    <div>
      {/* Server fetches data, passes to client chart */}
      <StockMovementChart data={movements} />
    </div>
  )
}
```

### Verification Checklist
- [ ] Charts render without SSR errors
- [ ] No "window is not defined" errors
- [ ] Tooltips show on hover
- [ ] Legends display correctly
- [ ] Responsive on mobile
- [ ] Loading state while chart loads
- [ ] `npm run build` passes

---

## Phase 7: Integration & Polish

### Goal
Add URL-based filtering, loading states, empty states, and ensure all features work together.

### Files to Create/Modify

| File | Purpose |
|------|---------|
| `app/products/page.tsx` | URL-based filters, sorting |
| `app/transactions/page.tsx` | Date range, type filters |
| `components/shared/loading-skeleton.tsx` | Skeleton loaders |
| `components/shared/sortable-header.tsx` | Sortable table column header |
| `components/shared/date-range-picker.tsx` | Date range selection |
| `components/shared/csv-export-button.tsx` | CSV export functionality |
| `components/shared/error-boundary.tsx` | Error boundary wrapper |
| `app/products/loading.tsx` | Products page loading |
| `app/transactions/loading.tsx` | Transactions page loading |
| `app/loading.tsx` | Dashboard loading |
| `app/error.tsx` | Global error boundary |
| `app/products/error.tsx` | Products page error boundary |
| `lib/csv-export.ts` | CSV generation utility |

### Implementation Details

**URL-based filtering pattern:**
```typescript
// components/products/product-filters.tsx
'use client'

import { useRouter, useSearchParams } from 'next/navigation'

export function ProductFilters({ categories }: { categories: Category[] }) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    params.delete('page') // Reset to page 1 on filter change
    router.push(`?${params.toString()}`)
  }

  return (
    <div className="flex gap-4">
      <Select onValueChange={(v) => updateFilter('category', v)}>
        {/* Category options */}
      </Select>
      <Select onValueChange={(v) => updateFilter('status', v)}>
        <SelectItem value="in_stock">In Stock</SelectItem>
        <SelectItem value="low_stock">Low Stock</SelectItem>
        <SelectItem value="out_of_stock">Out of Stock</SelectItem>
      </Select>
    </div>
  )
}
```

**Loading states (loading.tsx):**
```typescript
// app/products/loading.tsx
import { Skeleton } from '@/components/ui/skeleton'

export default function ProductsLoading() {
  return (
    <div className="grid grid-cols-3 gap-4">
      {Array.from({ length: 12 }).map((_, i) => (
        <Skeleton key={i} className="h-48 w-full" />
      ))}
    </div>
  )
}
```

**Empty state component:**
```typescript
// components/shared/empty-state.tsx
import { Package } from 'lucide-react'

export function EmptyState({
  icon: Icon = Package,
  title,
  description,
  action,
}: {
  icon?: React.ComponentType<{ className?: string }>
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <Icon className="h-12 w-12 text-muted-foreground" />
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
```

**Low stock alert integration:**
```typescript
// In dashboard or layout - show badge count
const lowStockCount = await getLowStockProducts().then(p => p.length)

// In navigation
<Link href="/products?status=low_stock">
  Low Stock
  {lowStockCount > 0 && (
    <Badge variant="destructive">{lowStockCount}</Badge>
  )}
</Link>
```

**Toast notifications:**
```typescript
// After successful action
import { toast } from '@/components/ui/use-toast'

// In form after successful submit
if (state?.message && !state?.errors) {
  toast({ title: 'Success', description: state.message })
}
```

**components/shared/sortable-header.tsx pattern:**
```typescript
'use client'
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'

export function SortableHeader({ column, label }: { column: string; label: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const currentSort = searchParams.get('sortBy')
  const currentOrder = searchParams.get('sortOrder') || 'asc'

  const handleSort = () => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('sortBy', column)
    params.set('sortOrder', currentSort === column && currentOrder === 'asc' ? 'desc' : 'asc')
    router.push(`?${params.toString()}`)
  }

  return (
    <button onClick={handleSort} className="flex items-center gap-1">
      {label}
      {currentSort === column
        ? (currentOrder === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />)
        : <ArrowUpDown size={14} className="text-muted-foreground" />}
    </button>
  )
}
```

**components/shared/date-range-picker.tsx pattern:**
```typescript
'use client'
import { useState } from 'react'
import { format } from 'date-fns'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useRouter, useSearchParams } from 'next/navigation'

export function DateRangePicker() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({
    from: searchParams.get('startDate') ? new Date(searchParams.get('startDate')!) : undefined,
    to: searchParams.get('endDate') ? new Date(searchParams.get('endDate')!) : undefined,
  })

  const handleSelect = (range: { from?: Date; to?: Date }) => {
    setDateRange(range)
    const params = new URLSearchParams(searchParams.toString())
    if (range.from) params.set('startDate', format(range.from, 'yyyy-MM-dd'))
    if (range.to) params.set('endDate', format(range.to, 'yyyy-MM-dd'))
    router.push(`?${params.toString()}`)
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">
          {dateRange.from ? format(dateRange.from, 'PP') : 'Start'} -
          {dateRange.to ? format(dateRange.to, 'PP') : 'End'}
        </Button>
      </PopoverTrigger>
      <PopoverContent>
        <Calendar mode="range" selected={dateRange} onSelect={handleSelect} />
      </PopoverContent>
    </Popover>
  )
}
```

**lib/csv-export.ts pattern:**
```typescript
export function generateCSV<T extends Record<string, unknown>>(
  data: T[],
  columns: { key: keyof T; header: string }[]
): string {
  const headers = columns.map(c => c.header).join(',')
  const rows = data.map(row =>
    columns.map(c => {
      const value = row[c.key]
      // Escape quotes and wrap in quotes if contains comma
      const str = String(value ?? '')
      return str.includes(',') || str.includes('"') ? `"${str.replace(/"/g, '""')}"` : str
    }).join(',')
  )
  return [headers, ...rows].join('\n')
}

export function downloadCSV(csv: string, filename: string) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `${filename}-${new Date().toISOString().split('T')[0]}.csv`
  link.click()
}
```

**components/shared/csv-export-button.tsx pattern:**
```typescript
'use client'
import { Download } from 'lucide-react'
import { generateCSV, downloadCSV } from '@/lib/csv-export'

export function CSVExportButton<T extends Record<string, unknown>>({
  data,
  columns,
  filename,
}: {
  data: T[]
  columns: { key: keyof T; header: string }[]
  filename: string
}) {
  const handleExport = () => {
    const csv = generateCSV(data, columns)
    downloadCSV(csv, filename)
  }

  return (
    <Button variant="outline" onClick={handleExport}>
      <Download className="mr-2 h-4 w-4" />
      Export CSV
    </Button>
  )
}
```

**app/error.tsx pattern (Error Boundary):**
```typescript
'use client'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
      <h2 className="text-2xl font-bold text-destructive">Something went wrong!</h2>
      <p className="text-muted-foreground mt-2">{error.message}</p>
      <Button onClick={reset} className="mt-4">Try again</Button>
    </div>
  )
}
```

### Final Verification Checklist
- [x] All 15 PRD features implemented
- [x] URL filters work and persist
- [x] Column sorting works in tables
- [x] Date range picker filters transactions
- [x] CSV export downloads correctly formatted file
- [x] Loading skeletons show during navigation
- [x] Empty states display when no data
- [x] Toast notifications for success/error
- [x] Error boundaries catch and display errors gracefully
- [x] Low stock badge updates in real-time
- [x] Charts render correctly
- [x] Mobile responsive design
- [x] Keyboard navigation works
- [x] `npm run build` passes with 0 errors
- [x] `npm run lint` passes

### Phase 7 Completion Status
**Status:** ✅ COMPLETE
**Completed:** 2025-01-18
**Build Status:** ✅ Production build successful with 0 errors

**Files Created:**
- `lib/csv-export.ts` - CSV generation and download utilities
- `components/shared/csv-export-button.tsx` - Reusable CSV export button
- `components/shared/sortable-header.tsx` - URL-based sortable table headers
- `components/products/products-csv-export.tsx` - Products CSV export wrapper
- `components/transactions/transactions-csv-export.tsx` - Transactions CSV export wrapper
- `app/loading.tsx` - Dashboard loading skeleton
- `app/products/loading.tsx` - Products page loading skeleton
- `app/transactions/loading.tsx` - Transactions page loading skeleton
- `app/error.tsx` - Global error boundary
- `app/products/error.tsx` - Products page error boundary

**Features Delivered:**
- ✅ URL-based filtering with useSearchParams (products, transactions)
- ✅ Column sorting with sortable headers
- ✅ CSV export for products and transactions
- ✅ Loading states using Next.js loading.tsx convention
- ✅ Error boundaries using Next.js error.tsx convention
- ✅ Toast notifications with sonner
- ✅ Empty states for no data scenarios
- ✅ Mobile responsive design throughout

**All 15 PRD Features Verified:**
- F1-F5: Product Management ✅
- F6-F10: Transaction & Supplier Management ✅
- F11-F15: Dashboard & Analytics ✅

---

## Summary

| Phase | Status | Files | Key Deliverables |
|-------|--------|-------|------------------|
| 1 | ✅ | 6 | Drizzle config, Docker, env, shadcn/ui |
| 2 | ✅ | 3 | 4 tables, indexes, relations |
| 3 | ✅ | 5 | 18+ query functions (incl. alert queries) |
| 4 | ✅ | 11 | CRUD actions, stock operations, TDD tests |
| 5 | ✅ | 26+ | Pages, forms, supplier/category components |
| 6 | ✅ | 4 | 3 chart components |
| 7 | ✅ | 10 | Filters, sorting, CSV export, loading states, error boundaries |

**Total: ~71 files**

**Project Status:** ✅ **COMPLETE** - All 7 phases implemented successfully
**Last Updated:** 2025-01-18
**Production Build:** ✅ Passing with 0 errors

### Critical Reminders

1. **Run `npm run build` after EACH phase**
2. **TDD is MANDATORY for Phase 4**
3. **Always use `isNull(deletedAt)` in queries**
4. **Always use `db.transaction()` for stock operations**
5. **Always call `revalidatePath()` after mutations**
6. **Always use dynamic imports for Recharts**
