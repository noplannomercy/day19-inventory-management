# Inventory Management System - Product Requirements Document

## 1. Project Overview

**Project Name:** Inventory Management System  
**Project Code:** Day 19  
**Duration:** 1 Day (4-5 hours)  
**Difficulty:** Level 3

### 1.1 Purpose
A comprehensive inventory management system for small to medium businesses to track products, manage stock levels, record transactions, and monitor supplier relationships. The system provides real-time inventory visibility, low stock alerts, and transaction history tracking.

### 1.2 Goals
- Efficient product catalog management with SKU tracking
- Real-time stock level monitoring with automated alerts
- Complete transaction history (stock in/out)
- Supplier relationship management
- Visual analytics for inventory trends and category distribution

---

## 2. Tech Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| Framework | Next.js (App Router) | 16.1.3 | Server-side rendering, routing |
| Language | TypeScript | 5.x | Type safety |
| Database | PostgreSQL | 16 | Relational data storage |
| ORM | Drizzle ORM | 0.45.1 | Type-safe queries |
| UI Components | shadcn/ui | Latest | Accessible components |
| Styling | Tailwind CSS | 4.x | Utility-first styling |
| Charts | Recharts | 3.6.0 | Data visualization |
| Date Handling | date-fns | 4.1.0 | Date formatting |
| Validation | Zod | Latest | Schema validation |
| Container | Docker | Latest | PostgreSQL dev environment |

---

## 3. Features (15 Total)

### 3.1 Inventory Management Features (5)

#### F1: Product Registration
**Description:** Create new products in the inventory system with complete details.

**Input Fields:**
- SKU (Stock Keeping Unit) - Unique identifier, auto-generated or manual
- Product Name - Required, max 200 characters
- Category - Dropdown selection from categories table
- Initial Quantity - Non-negative integer
- Unit Price - Decimal, 2 decimal places
- Minimum Stock Level - Alert threshold, non-negative integer
- Description - Optional, text area
- Unit of Measurement - e.g., pieces, kg, liters

**Validation:**
- SKU must be unique
- Price must be positive
- Quantity cannot be negative
- Minimum stock level must be less than or equal to initial quantity

**Output:**
- Product created confirmation
- Product ID generated
- Redirect to product list
- Show success toast notification

---

#### F2: Product Search & Filter
**Description:** Search and filter products by multiple criteria.

**Search Criteria:**
- Text search: Product name, SKU
- Filter by: Category, Stock status (In Stock, Low Stock, Out of Stock)
- Sort by: Name (A-Z, Z-A), Price (Low-High, High-Low), Quantity, Created Date

**Stock Status Logic:**
- **Out of Stock:** quantity = 0
- **Low Stock:** 0 < quantity <= min_stock_level
- **In Stock:** quantity > min_stock_level

**Output:**
- Product cards in grid layout
- Display: SKU, Name, Category, Current Quantity, Price, Stock Status Badge
- Pagination: 12 products per page
- Empty state when no results

---

#### F3: Product Update
**Description:** Edit existing product details.

**Editable Fields:**
- Product Name
- Category
- Unit Price
- Minimum Stock Level
- Description
- Unit of Measurement

**Non-Editable:**
- SKU (immutable after creation)
- Current Quantity (only modified through transactions)
- Created Date

**Validation:**
- Same as F1
- Cannot set min_stock_level above current quantity without warning

**Output:**
- Updated product confirmation
- Show before/after comparison
- Update timestamp recorded

---

#### F4: Product Delete
**Description:** Remove products from the system with safeguards.

**Delete Rules:**
- Cannot delete products with transaction history (archive instead)
- Show confirmation dialog with product details
- Soft delete: Set deleted_at timestamp
- Products with deleted_at are hidden from main views

**Confirmation Dialog:**
- Product name and SKU
- Current quantity
- Number of associated transactions
- Warning if transactions exist

**Output:**
- Product archived/deleted confirmation
- Removed from product list
- Toast notification

---

#### F5: Low Stock Alerts
**Description:** Automated alerts for products below minimum stock level.

**Alert Logic:**
- Trigger when: current_quantity <= min_stock_level
- Alert displays on dashboard
- Badge indicator on product cards

**Alert Information:**
- Product name and SKU
- Current quantity
- Minimum stock level
- Shortage amount (min_stock_level - current_quantity)
- Days since went low (if tracked)

**Actions from Alert:**
- Quick link to product detail
- Quick "Stock In" button
- Dismiss alert (temporary)

**Output:**
- Alert panel on dashboard
- Count badge in navigation
- Visual indicator on product cards (red badge)

---

### 3.2 Stock Transaction Features (5)

#### F6: Stock In (Receive Inventory)
**Description:** Record incoming stock from suppliers or returns.

**Input Fields:**
- Product - Searchable dropdown
- Quantity - Positive integer
- Supplier - Dropdown from suppliers table
- Unit Cost - Price paid per unit (optional, for cost tracking)
- Reference Number - PO number, invoice number (optional)
- Notes - Transaction details (optional)
- Transaction Date - Defaults to now, editable

**Process:**
1. Validate product exists
2. Validate quantity > 0
3. Create stock_transaction record (type: 'IN')
4. Update product.quantity = product.quantity + transaction.quantity
5. Record timestamp and user

**Output:**
- Stock updated confirmation
- Updated product quantity displayed
- Transaction ID generated
- Redirect to transaction list or product detail

---

#### F7: Stock Out (Issue/Sell Inventory)
**Description:** Record outgoing stock for sales, consumption, or wastage.

**Input Fields:**
- Product - Searchable dropdown
- Quantity - Positive integer
- Reason - Dropdown: Sale, Production Use, Wastage, Return, Other
- Customer/Recipient - Optional text field
- Reference Number - Order number, invoice number (optional)
- Notes - Transaction details (optional)
- Transaction Date - Defaults to now, editable

**Validation:**
- Quantity must not exceed current stock
- Warning if quantity > current stock (block transaction)
- Confirmation if transaction brings stock below min_stock_level

**Process:**
1. Check sufficient stock available
2. Create stock_transaction record (type: 'OUT')
3. Update product.quantity = product.quantity - transaction.quantity
4. Trigger low stock alert if applicable

**Output:**
- Stock updated confirmation
- Updated product quantity
- Low stock warning if threshold reached
- Transaction ID generated

---

#### F8: Transaction History
**Description:** View complete history of all stock movements.

**Display Information:**
- Transaction ID
- Date & Time
- Product (name and SKU)
- Type (IN/OUT with color coding: green for IN, red for OUT)
- Quantity (with +/- prefix)
- Supplier (for IN) / Reason (for OUT)
- Reference Number
- Notes
- Before/After Quantity

**Filters:**
- Date range picker
- Transaction type (All, IN, OUT)
- Product filter
- Supplier filter
- Sort by date (newest/oldest first)

**Features:**
- Export to CSV
- Pagination (20 transactions per page)
- Search by reference number

**Output:**
- Transaction list table
- Summary statistics (total IN, total OUT, net change)
- Quick view modal for transaction details

---

#### F9: Transaction Statistics
**Description:** Analyze stock movement patterns over time.

**Statistics Displayed:**
- **Time Period Selector:** Last 7 days, 30 days, 90 days, Custom range
- **Total Transactions:** Count of IN and OUT transactions
- **Total Quantity IN:** Sum of all incoming stock
- **Total Quantity OUT:** Sum of all outgoing stock
- **Net Change:** Total IN - Total OUT
- **Most Active Products:** Top 10 by transaction count
- **Top Suppliers:** By quantity delivered
- **Stock Out Reasons:** Breakdown of OUT transaction reasons

**Charts:**
- Line chart: Daily stock movements (IN vs OUT)
- Bar chart: Monthly transaction volume
- Pie chart: Stock out reasons distribution

**Output:**
- Statistics cards
- Interactive charts (Recharts)
- Exportable data

---

#### F10: Supplier Management
**Description:** Manage supplier information and track relationships.

**Supplier Fields:**
- Supplier Name - Required, max 200 characters
- Contact Person - Optional
- Email - Email validation
- Phone - Phone number validation (optional)
- Address - Text area (optional)
- Notes - Internal notes about supplier (optional)
- Status - Active/Inactive
- Created Date - Auto

**Supplier Statistics:**
- Total transactions (Stock IN count)
- Total quantity supplied
- Last transaction date
- Active products supplied

**Features:**
- CRUD operations (Create, Read, Update, Delete)
- Search suppliers by name
- Filter by status (Active/Inactive)
- Associate transactions with suppliers

**Output:**
- Supplier list with statistics
- Supplier detail page with transaction history
- Quick add supplier from Stock IN form

---

### 3.3 Dashboard & Analytics (5)

#### F11: Inventory Overview Dashboard
**Description:** Real-time snapshot of inventory status.

**Key Metrics:**
- **Total Products:** Count of active products
- **Total Stock Value:** Sum of (quantity × unit_price) for all products
- **Low Stock Items:** Count of products with quantity <= min_stock_level
- **Out of Stock Items:** Count of products with quantity = 0
- **Total Categories:** Count of active categories

**Visual Elements:**
- Metric cards with icons
- Trend indicators (up/down from last period)
- Color coding: green (good), yellow (warning), red (critical)

**Quick Actions:**
- Add New Product button
- Stock In button
- Stock Out button
- View Low Stock button

**Output:**
- Dashboard page with metrics
- Responsive card layout
- Real-time data (no caching)

---

#### F12: Low Stock Warnings Panel
**Description:** Prominent display of products requiring attention.

**Display Format:**
- Table or card list
- Sort by: Shortage amount (highest first), Product name
- Show: Product name, SKU, Current qty, Min qty, Shortage amount

**Warning Levels:**
- **Critical:** quantity = 0 (red)
- **Low:** 0 < quantity <= min_stock_level (orange)

**Actions:**
- Quick Stock In button per product
- View product detail link
- Adjust minimum stock level link

**Output:**
- Warning panel on dashboard
- Expandable/collapsible section
- Badge count in navigation
- Empty state when no warnings

---

#### F13: Stock Movement Charts
**Description:** Visual representation of inventory trends.

**Chart 1: Stock Movement Timeline (Line Chart)**
- X-axis: Date (last 30 days)
- Y-axis: Quantity
- Two lines: Stock IN (green), Stock OUT (red)
- Hover tooltip: Date, IN count, OUT count

**Chart 2: Category Distribution (Pie Chart)**
- Show: Percentage of total stock value by category
- Interactive: Click to filter products by category
- Legend with category names and percentages

**Chart 3: Top 10 Products by Transaction Frequency (Bar Chart)**
- X-axis: Product names
- Y-axis: Transaction count
- Color: Blue for IN-heavy, Red for OUT-heavy
- Hover tooltip: Product name, IN count, OUT count

**Data Source:**
- stock_transactions table aggregated
- products table for current quantities
- categories table for grouping

**Output:**
- Charts panel in dashboard or separate /stats page
- Responsive design (mobile: stack vertically)
- Loading state while fetching data

---

#### F14: Category Distribution Analysis
**Description:** Analyze inventory composition by category.

**Metrics per Category:**
- Total products in category
- Total quantity across products
- Total value (sum of quantity × price)
- Percentage of overall inventory value
- Average product quantity
- Products below minimum stock

**Display Format:**
- Table with columns: Category, Product Count, Total Qty, Total Value, %
- Sort by any column
- Visual bar showing percentage

**Visualization:**
- Donut chart: Stock value by category
- Bar chart: Product count by category

**Output:**
- Category analysis table
- Interactive charts
- Drill-down to category products

---

#### F15: Recent Transactions Feed
**Description:** Live feed of latest stock movements.

**Display:**
- Last 10 transactions
- Compact card format per transaction
- Color coding: Green (IN), Red (OUT)
- Show: Time ago, Product name, Quantity (+/-), Transaction type

**Features:**
- Auto-refresh (every 30 seconds optional)
- Click to view transaction detail
- Filter by type (IN/OUT)

**Card Content:**
- Icon (arrow-up for IN, arrow-down for OUT)
- Product name and SKU
- Quantity with +/- prefix
- Time ago (e.g., "2 minutes ago")
- Supplier name (for IN) or reason (for OUT)

**Output:**
- Transaction feed panel on dashboard
- Expandable to full transaction history
- Empty state when no recent transactions

---

## 4. Database Schema

### 4.1 Tables

#### products
```sql
id                SERIAL PRIMARY KEY
sku               VARCHAR(100) UNIQUE NOT NULL
name              VARCHAR(200) NOT NULL
description       TEXT
category_id       INTEGER REFERENCES categories(id) ON DELETE SET NULL
quantity          INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0)
unit_price        DECIMAL(10, 2) NOT NULL CHECK (unit_price >= 0)
min_stock_level   INTEGER NOT NULL DEFAULT 0 CHECK (min_stock_level >= 0)
unit_of_measure   VARCHAR(50) -- e.g., "pieces", "kg", "liters"
created_at        TIMESTAMP DEFAULT NOW()
updated_at        TIMESTAMP DEFAULT NOW()
deleted_at        TIMESTAMP -- Soft delete
```

**Indexes:**
- `products_sku_idx` ON sku
- `products_category_id_idx` ON category_id
- `products_deleted_at_idx` ON deleted_at
- `products_quantity_idx` ON quantity (for low stock queries)

---

#### categories
```sql
id          SERIAL PRIMARY KEY
name        VARCHAR(100) UNIQUE NOT NULL
description TEXT
created_at  TIMESTAMP DEFAULT NOW()
```

**Indexes:**
- `categories_name_idx` ON name

---

#### stock_transactions
```sql
id              SERIAL PRIMARY KEY
product_id      INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT
type            VARCHAR(10) NOT NULL CHECK (type IN ('IN', 'OUT'))
quantity        INTEGER NOT NULL CHECK (quantity > 0)
supplier_id     INTEGER REFERENCES suppliers(id) ON DELETE SET NULL -- For IN transactions
reason          VARCHAR(50) -- For OUT transactions: "Sale", "Wastage", etc.
unit_cost       DECIMAL(10, 2) -- Cost per unit for IN transactions
reference_no    VARCHAR(100) -- PO number, invoice number, etc.
notes           TEXT
transaction_date TIMESTAMP NOT NULL DEFAULT NOW()
created_at      TIMESTAMP DEFAULT NOW()
```

**Indexes:**
- `stock_transactions_product_id_idx` ON product_id
- `stock_transactions_type_idx` ON type
- `stock_transactions_transaction_date_idx` ON transaction_date
- `stock_transactions_supplier_id_idx` ON supplier_id

---

#### suppliers
```sql
id            SERIAL PRIMARY KEY
name          VARCHAR(200) NOT NULL
contact_person VARCHAR(100)
email         VARCHAR(100)
phone         VARCHAR(20)
address       TEXT
notes         TEXT
status        VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive'))
created_at    TIMESTAMP DEFAULT NOW()
updated_at    TIMESTAMP DEFAULT NOW()
```

**Indexes:**
- `suppliers_name_idx` ON name
- `suppliers_status_idx` ON status

---

### 4.2 Relationships

```mermaid
erDiagram
    categories ||--o{ products : contains
    products ||--o{ stock_transactions : has
    suppliers ||--o{ stock_transactions : supplies

    products {
        serial id PK
        varchar sku UK
        varchar name
        integer category_id FK
        integer quantity
        decimal unit_price
        integer min_stock_level
        timestamp deleted_at
    }

    categories {
        serial id PK
        varchar name UK
    }

    stock_transactions {
        serial id PK
        integer product_id FK
        varchar type
        integer quantity
        integer supplier_id FK
        timestamp transaction_date
    }

    suppliers {
        serial id PK
        varchar name
        varchar status
    }
```

**Relationship Rules:**
- products.category_id → categories.id (SET NULL on category delete)
- stock_transactions.product_id → products.id (RESTRICT - cannot delete products with transactions)
- stock_transactions.supplier_id → suppliers.id (SET NULL on supplier delete)

---

## 5. Pages

### 5.1 Page Structure

```
app/
├── page.tsx                    # Dashboard (F11, F12, F13, F15)
├── products/
│   ├── page.tsx               # Product list with search/filter (F2)
│   └── [id]/
│       └── page.tsx           # Product detail
├── transactions/
│   ├── page.tsx               # Transaction history (F8)
│   └── stats/
│       └── page.tsx           # Transaction statistics (F9)
├── suppliers/
│   └── page.tsx               # Supplier management (F10)
└── categories/
    └── page.tsx               # Category management
```

---

### 5.2 Page Descriptions

#### / (Dashboard)
- F11: Inventory Overview - Metric cards
- F12: Low Stock Warnings - Expandable panel
- F15: Recent Transactions - Feed widget
- Quick action buttons

#### /products
- F2: Product list with search bar, filters, sort dropdown
- F1: "Add Product" button → Dialog/Modal
- F3: Edit button per product → Dialog/Modal
- F4: Delete button per product → Confirmation dialog
- Pagination controls

#### /transactions
- F8: Transaction history table
- Filters: Date range, type, product, supplier
- F6: "Stock In" button → Form dialog
- F7: "Stock Out" button → Form dialog
- Export CSV button

#### /transactions/stats
- F9: Statistics dashboard
- Time period selector
- Charts section
- Top products/suppliers tables

#### /suppliers
- F10: Supplier list
- Add/Edit/Delete buttons
- Search bar
- Supplier detail cards with statistics

---

## 6. User Flows

### 6.1 Add New Product Flow

```
1. User clicks "Add Product" button
2. Dialog/Modal opens with form (F1 fields)
3. User fills in product details
   - SKU auto-generated or manual entry
   - Select category from dropdown
   - Enter quantity, price, min_stock_level
4. Client-side validation (Zod)
5. Submit → Server Action
6. Server validation
7. Insert into products table
8. Success: Close dialog, show toast, refresh product list
9. Error: Display error messages inline
```

---

### 6.2 Record Stock In Flow

```
1. User clicks "Stock In" from dashboard or transactions page
2. Dialog opens with form (F6 fields)
3. User searches and selects product
4. Enters quantity and supplier
5. Optional: reference number, notes
6. Submit → Server Action
7. Server validates quantity > 0
8. Create stock_transaction record (type: 'IN')
9. Update product.quantity = quantity + transaction.quantity
10. Success: Close dialog, show toast with updated quantity
11. Redirect to transaction history or product detail
```

---

### 6.3 Low Stock Alert Response Flow

```
1. Dashboard displays low stock warning panel (F12)
2. User sees product with quantity = 5, min = 10
3. User clicks "Quick Stock In" button
4. Stock In dialog pre-filled with product
5. User enters quantity = 10
6. Submit → Stock In flow (6.2)
7. Product quantity updated to 15
8. Low stock alert auto-dismissed
9. Success toast: "Stock replenished. Alert cleared."
```

---

### 6.4 View Transaction History Flow

```
1. User navigates to /transactions
2. Page displays last 30 days of transactions by default (F8)
3. User applies filters:
   - Date range: Last 7 days
   - Type: Only IN transactions
   - Product: "Widget A"
4. Transaction list updates
5. User clicks on a transaction row
6. Detail modal/page shows:
   - Full transaction details
   - Before/After quantity
   - Related product info
7. User clicks "View Product" → Navigate to product detail page
```

---

## 7. UI/UX Requirements

### 7.1 Design Principles
- **Clean & Minimal:** Focus on data, minimal decoration
- **Responsive:** Mobile-first, works on tablets and desktops
- **Accessible:** WCAG 2.1 AA compliance, keyboard navigation
- **Fast:** Optimistic updates, loading states, no unnecessary spinners

### 7.2 Color Coding
- **IN Transactions:** Green (#10b981)
- **OUT Transactions:** Red (#ef4444)
- **Low Stock:** Orange/Yellow (#f59e0b)
- **Out of Stock:** Red (#dc2626)
- **In Stock:** Green (#22c55e)
- **Inactive:** Gray (#6b7280)

### 7.3 Components (shadcn/ui)
- Button, Card, Dialog, Input, Textarea, Select, Badge
- Table, Dropdown Menu, Popover, Calendar (date picker)
- Alert, Toast, Checkbox, Label
- Tabs (for dashboard sections)

### 7.4 Responsive Breakpoints
- Mobile: < 640px (single column, stacked cards)
- Tablet: 640px - 1024px (2 columns)
- Desktop: > 1024px (3 columns for cards, full table widths)

---

## 8. Validation Rules

### 8.1 Product Validation
- SKU: Required, unique, alphanumeric + hyphens, max 100 chars
- Name: Required, max 200 chars
- Quantity: Non-negative integer
- Price: Positive decimal, 2 decimal places
- Min Stock Level: Non-negative, should be < initial quantity (warning if not)

### 8.2 Transaction Validation
- Quantity: Must be positive integer
- Stock Out: Quantity must not exceed current stock
- Date: Cannot be future date
- Supplier (for IN): Must be active supplier

### 8.3 Supplier Validation
- Name: Required, max 200 chars
- Email: Valid email format if provided
- Phone: Valid phone format if provided

---

## 9. Performance Requirements

### 9.1 Page Load Times
- Dashboard: < 2 seconds (includes charts)
- Product list: < 1 second for 12 products
- Transaction history: < 1.5 seconds for 20 transactions

### 9.2 Database Queries
- Use indexes for all frequent queries
- Pagination for lists > 20 items
- Aggregate queries (stats) should complete in < 500ms

### 9.3 Real-time Updates
- Dashboard metrics: Real-time (no caching)
- Product quantities: Update immediately after transaction
- Low stock alerts: Trigger immediately when threshold crossed

---

## 10. Security Considerations

### 10.1 Data Validation
- Server-side validation with Zod for all inputs
- Prevent SQL injection via Drizzle ORM parameterized queries
- XSS prevention via React's built-in escaping

### 10.2 Business Logic Constraints
- Cannot delete products with transaction history (soft delete only)
- Cannot record stock out quantity > current stock
- Transaction dates cannot be future dates

### 10.3 Data Integrity
- Foreign key constraints enforced at database level
- Check constraints for non-negative quantities
- Unique constraints on SKU, category names

---

## 11. Future Enhancements (Out of Scope for Day 19)

- Multi-user authentication and role-based access
- Barcode scanning for quick product lookup
- Email notifications for low stock alerts
- Batch import/export (CSV, Excel)
- Purchase order generation
- Integration with accounting systems
- Mobile app for warehouse staff
- Advanced reporting (profit margins, turnover rates)
- Multi-location inventory tracking

---

## 12. Success Criteria

### 12.1 Functional
- ✅ All 15 features implemented and working
- ✅ Database schema deployed to local and dev environments
- ✅ CRUD operations for products, transactions, suppliers, categories
- ✅ Charts render without SSR errors
- ✅ Filters and search work correctly

### 12.2 Technical
- ✅ `npm run build` passes with 0 errors
- ✅ All queries include proper indexes
- ✅ Responsive design on mobile, tablet, desktop
- ✅ Accessible keyboard navigation
- ✅ No console errors in production build

### 12.3 Code Quality
- ✅ TypeScript strict mode enabled
- ✅ Zod validation on all Server Actions
- ✅ Consistent naming conventions
- ✅ Proper error handling and user feedback
- ✅ Clean separation: queries in db/queries, actions in app/actions