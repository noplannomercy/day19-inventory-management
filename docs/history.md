## 0. PRD.md 작성

## 1. db settings
	docker exec -it budget-tracker-db psql -U budget -d postgres -c "CREATE DATABASE inventory;"  #local, dev 동일

## 2. 환경설정
	# nextjs 설치
	npx create-next-app@latest . --typescript --tailwind --app --use-npm

	# Drizzle 관련
	npm install drizzle-orm postgres zod date-fns

	# Dev 의존성
	npm install -D drizzle-kit

	# Recharts
	npm install recharts

	npx shadcn@latest init
	npx shadcn@latest add button card dialog input select textarea badge table dropdown-menu popover calendar alert toast checkbox label tabs

	# context7
	claude mcp add --header "CONTEXT7_API_KEY: ctx7sk-0f5ec4f5-19f2-45c2-a9d2-d5f0a2f214df" --transport http context7 https://mcp.context7.com/mcp

	# 확인
	claude mcp list

## 3. ARCHITECTURE.md
	Read docs/PRD.md

	Create docs/ARCHITECTURE.md for the Inventory Management System.

	Include:
	- System overview
	- Tech stack details
	- Folder structure
	- Data flow diagrams (Mermaid)
	- Component architecture
	- Server Actions structure
	- Database connection patterns

	use context7 for Next.js 16 App Router best practices and Drizzle ORM patterns.

	Keep it comprehensive but concise.

	Save to: docs/ARCHITECTURE.md

## 4. DATABASE.md
	Read docs/PRD.md and docs/ARCHITECTURE.md

	Create docs/DATABASE.md with complete database documentation.

	Include:
	- Table schemas with all columns and constraints
	- Indexes and their purposes
	- Foreign key relationships
	- Sample queries for common operations
	- Drizzle ORM usage examples
	- Migration commands

	use context7 for Drizzle ORM best practices and PostgreSQL optimization.

	Save to: docs/DATABASE.md

## 5.CLAUDE.md
	Read all docs: PRD.md, ARCHITECTURE.md, DATABASE.md

	Create CLAUDE.md with strict project rules for Claude Code.

	Include:

	## Project: Inventory Management System

	Brief description and tech stack with versions.

	## Commands
	- Build: npm run build (RUN AFTER EACH PHASE!)
	- Test: npm test
	- Dev: npm run dev
	- DB: drizzle-kit commands
	- Docker: postgres commands

	## TDD Workflow (MANDATORY)

	**CRITICAL: All business logic MUST use TDD**

	**Phase 1 - Tests FIRST:**
	- Write tests based on PRD requirements
	- DO NOT implement functionality yet
	- Run tests, confirm they FAIL
	- STOP and show test results

	**Phase 2 - Implementation:**
	- Implement code to pass tests
	- DO NOT modify tests during implementation
	- Run tests after each change
	- All tests must pass before next phase

	**Phase 3 - Verification:**
	- Run full test suite
	- Run npm run build
	- Commit only when both pass

	**Must-test components:**
	- Stock In/Out logic (quantity validation)
	- Product quantity updates (atomic operations)
	- Low stock alert triggers
	- Soft delete behavior
	- Transaction history integrity
	- Supplier associations

	## Critical Rules

	### YOU MUST:
	1. **Run npm run build after EACH phase** - Catches errors early
	2. **Use 'use server' directive** for all Server Actions
	3. **Use 'use client'** for interactive components (forms, charts, modals)
	4. **Call revalidatePath()** after every mutation
	5. **Validate with Zod safeParse()** - Return { errors: ... }
	6. **Use database transactions** for stock operations (product + transaction table)
	7. **Check stock availability** before stock out (quantity >= requested)
	8. **Include soft delete filter** - isNull(products.deletedAt) in all queries
	9. **Dynamic import Recharts** with ssr: false

	### NEVER:
	1. **NEVER skip build verification** between phases
	2. **NEVER import Recharts** in Server Components (SSR error)
	3. **NEVER allow negative quantities** in products or transactions
	4. **NEVER delete products** with transaction history (soft delete only)
	5. **NEVER modify tests** during implementation phase
	6. **NEVER skip revalidatePath()** after mutations
	7. **NEVER forget quantity checks** for stock out operations
	8. **NEVER update product quantity** without creating transaction record

	### ALWAYS:
	1. **ALWAYS separate** queries (db/queries/) from actions (app/actions/)
	2. **ALWAYS use transactions** for operations affecting multiple tables
	3. **ALWAYS trigger low stock alerts** when quantity <= min_stock_level
	4. **ALWAYS validate stock availability** before allowing stock out
	5. **ALWAYS record timestamp** for all transactions
	6. **ALWAYS use SQL transactions** for atomic stock operations:
	```typescript
	   await db.transaction(async (tx) => {
		 await tx.insert(stockTransactions).values(...)
		 await tx.update(products).set({ quantity: sql`${products.quantity} + ${qty}` })
	   })
	```

	## Validation Rules

	**Stock In:**
	- quantity > 0
	- supplier must exist (if provided)
	- date cannot be future

	**Stock Out:**
	- quantity > 0
	- quantity <= current stock (hard requirement)
	- reason required
	- date cannot be future

	**Product:**
	- SKU unique
	- quantity >= 0
	- price > 0
	- min_stock_level >= 0

	## Common Patterns

	**Server Action with useActionState:**
	```typescript
	'use server'
	export async function stockIn(prevState, formData) {
	  const result = schema.safeParse(...)
	  if (!result.success) return { errors: ... }
	  await db.transaction(...)
	  revalidatePath('/')
	  return { success: true }
	}
	```

	**Query with filters:**
	```typescript
	export async function getProducts(filters) {
	  return db.select()
		.from(products)
		.where(and(isNull(products.deletedAt), ...filters))
	}
	```

	**Dynamic Chart Import:**
	```typescript
	const Chart = dynamic(() => import('@/components/charts/...'), { ssr: false })
	```

	## Workflow

	1. **Phase-based**: Complete one phase fully before next
	2. **Build after each phase**: npm run build must pass
	3. **TDD mandatory**: Tests first for all business logic
	4. **Git**: Feature branches, conventional commits

	use context7 for Next.js 15+, Drizzle ORM, and Recharts patterns.

	Keep it actionable and project-specific.

	Save to: CLAUDE.md
	
## 6.IMPLEMENTATION.md
	Read all docs: PRD.md, ARCHITECTURE.md, DATABASE.md, CLAUDE.md

	Create docs/IMPLEMENTATION.md with phase-by-phase implementation plan using Level 2.5 documentation.

	**Level 2.5 Rules:**
	- Provide SPECIFIC file names (exact paths)
	- Provide SPECIFIC function names
	- Provide CORE logic patterns (not detailed implementation)
	- Use table format for clarity
	- Allow AI autonomy in "how" to implement

	Structure each phase with:
	- Goal (what this phase achieves)
	- Files to Create/Modify (table with file, purpose, core patterns)
	- Implementation Details (key patterns, not full code)
	- Verification Checklist

	**Phases to include:**

	Phase 1: Project Setup & Dependencies
	- Install dependencies
	- Configure Drizzle
	- Setup .env.local

	Phase 2: Database Schema & Connection
	- db/schema.ts (4 tables: products, categories, stock_transactions, suppliers)
	- db/index.ts (connection)
	- All indexes and constraints

	Phase 3: Query Functions
	- db/queries/products.ts (getProducts, getLowStock, getDashboardStats)
	- db/queries/transactions.ts
	- db/queries/suppliers.ts
	- db/queries/categories.ts
	- Separate from Server Actions!

	Phase 4: Server Actions (with TDD!)
	- app/actions/products.ts (CRUD with Zod validation)
	- app/actions/transactions.ts (stockIn, stockOut with DB transactions)
	- app/actions/suppliers.ts
	- app/actions/categories.ts
	- TDD: Tests FIRST, implementation SECOND

	Phase 5: UI Components
	- app/page.tsx (Dashboard)
	- components/products/* (list, form, card, filters)
	- components/transactions/* (stock-in-form, stock-out-form, list)
	- components/dashboard/* (metrics, low-stock-panel, recent-feed)
	- Server vs Client component decisions

	Phase 6: Charts & Visualizations
	- components/charts/stock-movement-chart.tsx (LineChart)
	- components/charts/category-pie-chart.tsx (PieChart)  
	- components/charts/top-products-chart.tsx (BarChart)
	- Dynamic import pattern (ssr: false)

	Phase 7: Integration & Polish
	- URL filtering/sorting
	- Low stock alert triggers
	- Empty states
	- Loading states
	- Error handling

	For each phase provide:
	1. Files table with: File | Purpose | Core Logic Pattern
	2. Key implementation patterns (NOT full code)
	3. TDD steps for Phase 4
	4. Verification checklist

	use context7 for inventory management patterns and Drizzle ORM best practices.

	Make it comprehensive but let AI decide implementation details.

	Save to: docs/IMPLEMENTATION.md
	
## 7.copilot
	Review this implementation plan for Day 19 project.

	Context:
	- Tech Stack: Next.js 16 + TypeScript + PostgreSQL + Drizzle ORM + shadcn/ui
	- Using Level 2.5 documentation strategy (specific files/functions, core patterns, AI autonomy)
	- Phase-based implementation with build verification after each phase
	- Context7 MCP available for library documentation

	Check for:
	1. **Completeness**: Are all features from PRD covered?
	2. **Phase Organization**: Is each phase atomic and buildable independently?
	3. **Level 2.5 Balance**: Enough detail without over-specification?
	4. **Technical Accuracy**: 
	   - Server Actions structured properly?
	   - Database schema correct?
	   - Dynamic imports where needed?
	   - revalidatePath() usage?
	5. **Missing Pieces**: Any critical files or patterns overlooked?
	6. **Dependencies**: Phase order logical?
	7. **Verification**: Build checks at right places?

	Rate each phase 1-5 and suggest improvements.

	Be critical - this is the ONLY checkpoint before implementation!
	
## 8. Fix the IMPLEMENTATION.md issues from review 

## 9. phase1
	Read:
	- docs/PRD.md
	- docs/ARCHITECTURE.md
	- docs/DATABASE.md
	- CLAUDE.md
	- docs/IMPLEMENTATION.md

	Implement Phase 1: Project Setup & Dependencies

	use context7 for:
	- Next.js 16 App Router setup best practices
	- shadcn/ui configuration and component installation
	- Drizzle ORM + PostgreSQL setup
	- TypeScript configuration

	Follow IMPLEMENTATION.md Phase 1 exactly:
	1. Verify/install dependencies
	2. Initialize shadcn/ui if needed
	3. Add required shadcn/ui components (list from IMPLEMENTATION.md)
	4. Create .env.local with environment variables
	5. Create drizzle.config.ts

	After completion:
	1. Run: npm run build
	2. Report build results
	3. Show list of installed packages
	4. STOP and wait for my approval before Phase 2

	DO NOT proceed to Phase 2 without approval.	
	
## 10. phase2
	Read:
	- docs/PRD.md
	- docs/ARCHITECTURE.md
	- docs/DATABASE.md
	- CLAUDE.md
	- docs/IMPLEMENTATION.md

	Implement Phase 2: Database Schema & Connection

	use context7 for:
	- Drizzle ORM pgTable definitions
	- PostgreSQL indexes and constraints
	- Relations API usage
	- Connection singleton pattern for dev HMR

	Follow IMPLEMENTATION.md Phase 2 specifications.

	After completion:
	1. Run: npx drizzle-kit push
	2. Run: npx drizzle-kit studio
	3. Run: npm run build
	4. Report: what was implemented
	5. STOP and wait for my approval before Phase 3

	DO NOT proceed to Phase 3 without approval.
	
## 11.	docker exec -it budget-tracker-db psql -U budget -d inventory 
		\dt
		
## 12. phase 4.1
	Read:
	- docs/PRD.md
	- docs/ARCHITECTURE.md
	- docs/DATABASE.md
	- CLAUDE.md
	- docs/IMPLEMENTATION.md

	Implement Phase 4: Server Actions (with TDD)

	use context7 for:
	- Zod validation schemas
	- Next.js Server Actions patterns
	- useActionState hook usage
	- revalidatePath best practices

	CRITICAL - TDD Process (MANDATORY):

	Phase 4.1 - Write Tests FIRST:
	1. Create test files for all actions
	2. Write tests (validation, business logic, success cases)
	3. Run tests - confirm they FAIL
	4. STOP and show me failing test results

	DO NOT implement actions yet.
	Wait for my approval to proceed to Phase 4.2.		
	
# 13.phase 4.2
	Read:
	- docs/PRD.md
	- docs/ARCHITECTURE.md
	- docs/DATABASE.md
	- CLAUDE.md
	- docs/IMPLEMENTATION.md

	Implement Phase 4.2: Implement Server Actions to Pass Tests

	use context7 for:
	- Server Actions implementation patterns
	- Zod validation error handling
	- Database transaction patterns
	- revalidatePath usage

	Follow IMPLEMENTATION.md Phase 4 specifications.

	CRITICAL Rules:
	- DO NOT modify any tests
	- Implement actions to make tests pass
	- Use db.transaction() for stock operations
	- Always call revalidatePath() after mutations
	- Check stock availability BEFORE stock out

	After completion:
	1. Run all tests - verify ALL PASS
	2. Run: npm run build
	3. Verify: zero build errors
	4. Report: test results and what was implemented
	5. STOP and wait for my approval before Phase 5

	DO NOT proceed to Phase 5 without approval.	
	
# 14. phase 5.
	Read:
	- docs/PRD.md
	- docs/ARCHITECTURE.md
	- docs/DATABASE.md
	- CLAUDE.md
	- docs/IMPLEMENTATION.md

	Implement Phase 5: UI Components

	use context7 for:
	- Next.js 16 App Router patterns
	- Server vs Client Component decisions
	- useActionState hook usage
	- searchParams handling in Server Components

	Follow IMPLEMENTATION.md Phase 5 specifications.

	After completion:
	1. Run: npm run build
	2. Verify: zero build errors
	3. Report: what pages and components were created
	4. STOP and wait for my approval before Phase 6

	DO NOT proceed to Phase 6 without approval.	
	
	
## phase 6.
	Read:
	- docs/PRD.md
	- docs/ARCHITECTURE.md
	- docs/DATABASE.md
	- CLAUDE.md
	- docs/IMPLEMENTATION.md

	Implement Phase 6: Charts & Visualizations

	use context7 for:
	- Recharts component usage
	- Dynamic import patterns to prevent SSR errors
	- ResponsiveContainer best practices

	Follow IMPLEMENTATION.md Phase 6 specifications.

	CRITICAL:
	- Use dynamic imports for ALL Recharts components
	- Set ssr: false to prevent "window is not defined" errors

	After completion:
	1. Run: npm run build
	2. Verify: zero build errors, no SSR errors
	3. Report: what charts were created
	4. STOP and wait for my approval before Phase 7

	DO NOT proceed to Phase 7 without approval.	
	
## Phase 7.
	Read:
	- docs/PRD.md
	- docs/ARCHITECTURE.md
	- docs/DATABASE.md
	- CLAUDE.md
	- docs/IMPLEMENTATION.md

	Implement Phase 7: Integration & Polish

	use context7 for:
	- URL-based filtering with useSearchParams
	- Loading states and Suspense patterns
	- Error boundary implementation
	- CSV export utilities

	Follow IMPLEMENTATION.md Phase 7 specifications.

	After completion:
	1. Run: npm run build
	2. Verify: zero build errors
	3. Run full manual test:
	   - All 15 PRD features working
	   - URL filters persist
	   - Sorting works
	   - CSV export downloads
	   - Loading states show
	   - Error boundaries catch errors
	4. Report: final results and feature checklist
	5. DONE - Project complete!

	This is the final phase.	