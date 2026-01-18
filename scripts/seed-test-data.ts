// Load environment variables FIRST before any imports
import * as dotenv from 'dotenv'
import * as path from 'path'
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })

// Now import database after env is loaded
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { categories, suppliers, products } from '../db/schema.js'

const connectionString = process.env.DATABASE_URL!

if (!connectionString) {
  console.error('DATABASE_URL not found in environment variables')
  process.exit(1)
}

const conn = postgres(connectionString)
const db = drizzle(conn)

async function seedTestData() {
  try {
    console.log('Seeding test data...')

    // Create test categories with explicit IDs
    await conn`
      INSERT INTO categories (id, name, description) VALUES
      (1, 'Electronics', 'Electronic items'),
      (2, 'Furniture', 'Office furniture')
    `
    // Reset sequence to start after seeded IDs
    await conn`SELECT setval('categories_id_seq', 2)`
    console.log('✓ Created test categories')

    // Create test suppliers with explicit IDs
    await conn`
      INSERT INTO suppliers (id, name, email, phone, status) VALUES
      (1, 'Test Supplier', 'supplier@test.com', '123-456-7890', 'active'),
      (2, 'Another Supplier', 'another@test.com', NULL, 'active')
    `
    await conn`SELECT setval('suppliers_id_seq', 2)`
    console.log('✓ Created test suppliers')

    // Create test products with explicit IDs
    await conn`
      INSERT INTO products (id, sku, name, category_id, quantity, unit_price, min_stock_level, description) VALUES
      (1, 'EXISTING-SKU', 'Existing Product', 1, 100, 50.00, 10, 'A test product'),
      (2, 'PROD-002', 'Another Product', 2, 50, 25.00, 5, NULL)
    `
    await conn`SELECT setval('products_id_seq', 2)`
    console.log('✓ Created test products')

    console.log('✓ Test data seeded successfully')
    await conn.end()
    process.exit(0)
  } catch (error) {
    console.error('Error seeding test data:', error)
    await conn.end()
    process.exit(1)
  }
}

seedTestData()
