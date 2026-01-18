# CLAUDE.md - Project Rules for Claude Code

## Project: Inventory Management System

Inventory tracking system for SMBs with stock management, transaction history, and supplier relationships.

### Tech Stack
| Technology | Version |
|------------|---------|
| Next.js (App Router) | 16.1.3 |
| React | 19.2.3 |
| TypeScript | 5.x |
| PostgreSQL | 16 |
| Drizzle ORM | 0.45.1 |
| Zod | 4.3.5 |
| Recharts | 3.6.0 |
| Tailwind CSS | 4.x |
| shadcn/ui | Latest |

---

## Commands

```bash
# Development
npm run dev              # Start dev server (localhost:3000)
npm run build            # Build for production - RUN AFTER EACH PHASE!
npm run lint             # Run ESLint

# Database
npx drizzle-kit generate # Generate migrations
npx drizzle-kit push     # Push schema to DB (dev only)
npx drizzle-kit studio   # Open Drizzle Studio

# Docker
docker compose up -d     # Start PostgreSQL
docker compose down      # Stop PostgreSQL
```

---

## TDD Workflow (MANDATORY)

**CRITICAL: All business logic MUST follow TDD**

### Phase 1 - Tests FIRST
```
1. Write tests based on PRD requirements
2. DO NOT implement functionality yet
3. Run tests - confirm they FAIL
4. STOP and show test results to user
```

### Phase 2 - Implementation
```
1. Implement code to pass tests
2. DO NOT modify tests during implementation
3. Run tests after each change
4. All tests must pass before next phase
```

### Phase 3 - Verification
```
1. Run full test suite
2. Run: npm run build
3. Commit only when BOTH pass
```

### Must-Test Components
- Stock In/Out logic (quantity validation)
- Product quantity updates (atomic operations)
- Low stock alert triggers (quantity <= min_stock_level)
- Soft delete behavior (deletedAt filter)
- Transaction history integrity
- Supplier associations

---

## Critical Rules

### YOU MUST:
1. **Run `npm run build` after EACH phase** - Catches errors early
2. **Use `'use server'` directive** for all Server Actions
3. **Use `'use client'`** for interactive components (forms, charts, modals)
4. **Call `revalidatePath()`** after every mutation
5. **Validate with `schema.safeParse()`** - Return `{ errors: ... }`
6. **Use database transactions** for stock operations
7. **Check stock availability** before stock out
8. **Include soft delete filter** - `isNull(products.deletedAt)`
9. **Dynamic import Recharts** with `ssr: false`

### NEVER:
1. **NEVER skip build verification** between phases
2. **NEVER import Recharts** in Server Components (SSR error)
3. **NEVER allow negative quantities** in products or transactions
4. **NEVER delete products** with transaction history (soft delete only)
5. **NEVER modify tests** during implementation phase
6. **NEVER skip `revalidatePath()`** after mutations
7. **NEVER forget quantity checks** for stock out
8. **NEVER update product quantity** without creating transaction record

### ALWAYS:
1. **ALWAYS separate** queries (`db/queries/`) from actions (`app/actions/`)
2. **ALWAYS use transactions** for multi-table operations
3. **ALWAYS trigger low stock alerts** when `quantity <= min_stock_level`
4. **ALWAYS validate stock availability** before stock out
5. **ALWAYS record timestamp** for all transactions
6. **ALWAYS use SQL transactions** for atomic stock operations

---

## Validation Rules

### Stock In
```typescript
quantity > 0                    // Must be positive
supplierId exists (if provided) // Valid supplier
transactionDate <= now          // No future dates
```

### Stock Out
```typescript
quantity > 0                    // Must be positive
quantity <= currentStock        // HARD REQUIREMENT
reason required                 // Sale, Wastage, etc.
transactionDate <= now          // No future dates
```

### Product
```typescript
sku unique                      // Unique identifier
quantity >= 0                   // Non-negative
unitPrice > 0                   // Positive price
minStockLevel >= 0              // Non-negative threshold
```

---

## Common Patterns

### Server Action with useActionState
```typescript
// app/actions/transactions.ts
'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { db } from '@/db'
import { products, stockTransactions } from '@/db/schema'
import { eq, sql } from 'drizzle-orm'

const stockInSchema = z.object({
  productId: z.coerce.number().positive(),
  quantity: z.coerce.number().positive(),
  supplierId: z.coerce.number().optional(),
})

type ActionState = { errors?: Record<string, string[]>; message?: string } | null

export async function stockIn(prevState: ActionState, formData: FormData): Promise<ActionState> {
  const result = stockInSchema.safeParse(Object.fromEntries(formData))

  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors }
  }

  const { productId, quantity, supplierId } = result.data

  try {
    await db.transaction(async (tx) => {
      await tx.insert(stockTransactions).values({
        productId,
        type: 'IN',
        quantity,
        supplierId: supplierId ?? null,
        transactionDate: new Date(),
      })

      await tx.update(products)
        .set({ quantity: sql`${products.quantity} + ${quantity}` })
        .where(eq(products.id, productId))
    })
  } catch {
    return { message: 'Database error' }
  }

  revalidatePath('/')
  revalidatePath('/products')
  revalidatePath('/transactions')
  return { message: 'Stock updated successfully' }
}
```

### Client Form with useActionState
```typescript
// components/stock-in-form.tsx
'use client'

import { useActionState } from 'react'
import { stockIn } from '@/app/actions/transactions'

export function StockInForm() {
  const [state, formAction, pending] = useActionState(stockIn, null)

  return (
    <form action={formAction}>
      {state?.errors?.quantity && <p className="text-red-500">{state.errors.quantity}</p>}
      <input name="quantity" type="number" required />
      <button type="submit" disabled={pending}>
        {pending ? 'Saving...' : 'Stock In'}
      </button>
    </form>
  )
}
```

### Query with Soft Delete Filter
```typescript
// db/queries/products.ts
import { eq, and, isNull, lte, gt } from 'drizzle-orm'
import { db } from '@/db'
import { products } from '@/db/schema'

export async function getActiveProducts() {
  return db.select()
    .from(products)
    .where(isNull(products.deletedAt))
}

export async function getLowStockProducts() {
  return db.select()
    .from(products)
    .where(and(
      isNull(products.deletedAt),
      gt(products.quantity, 0),
      lte(products.quantity, products.minStockLevel)
    ))
}
```

### Dynamic Chart Import (SSR: false)
```typescript
// components/dashboard/stock-chart.tsx
'use client'

import dynamic from 'next/dynamic'

const LineChart = dynamic(
  () => import('recharts').then(mod => mod.LineChart),
  { ssr: false }
)

const Line = dynamic(
  () => import('recharts').then(mod => mod.Line),
  { ssr: false }
)

export function StockChart({ data }: { data: ChartData[] }) {
  return (
    <LineChart data={data} width={600} height={300}>
      <Line dataKey="stockIn" stroke="#10b981" />
      <Line dataKey="stockOut" stroke="#ef4444" />
    </LineChart>
  )
}
```

### Stock Out with Validation
```typescript
// app/actions/transactions.ts
export async function stockOut(prevState: ActionState, formData: FormData): Promise<ActionState> {
  const result = stockOutSchema.safeParse(Object.fromEntries(formData))

  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors }
  }

  const { productId, quantity, reason } = result.data

  // CHECK STOCK AVAILABILITY - REQUIRED!
  const [product] = await db.select({ quantity: products.quantity })
    .from(products)
    .where(eq(products.id, productId))

  if (!product || product.quantity < quantity) {
    return { errors: { quantity: ['Insufficient stock'] } }
  }

  try {
    await db.transaction(async (tx) => {
      await tx.insert(stockTransactions).values({
        productId,
        type: 'OUT',
        quantity,
        reason,
        transactionDate: new Date(),
      })

      await tx.update(products)
        .set({ quantity: sql`${products.quantity} - ${quantity}` })
        .where(eq(products.id, productId))
    })
  } catch {
    return { message: 'Database error' }
  }

  revalidatePath('/')
  return { message: 'Stock updated successfully' }
}
```

---

## File Structure

```
app/
├── actions/           # Server Actions only
│   ├── products.ts
│   ├── transactions.ts
│   ├── suppliers.ts
│   └── categories.ts
├── products/page.tsx  # Server Component
├── transactions/page.tsx
└── page.tsx           # Dashboard

components/
├── ui/                # shadcn/ui
├── forms/             # Client Components ('use client')
└── charts/            # Dynamic imports (ssr: false)

db/
├── index.ts           # Connection singleton
├── schema.ts          # Drizzle schema
└── queries/           # Query functions only
    ├── products.ts
    ├── transactions.ts
    └── dashboard.ts

lib/
└── validations/       # Zod schemas
```

---

## Workflow

1. **Phase-based**: Complete one phase fully before next
2. **Build after each phase**: `npm run build` must pass
3. **TDD mandatory**: Tests first for all business logic
4. **Git**: Feature branches, conventional commits

### Commit Format
```
feat: add stock-in functionality
fix: correct quantity validation
test: add stock-out unit tests
```
