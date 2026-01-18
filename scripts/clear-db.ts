// Load environment variables FIRST before any imports
import * as dotenv from 'dotenv'
import * as path from 'path'
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })

// Now import database after env is loaded
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { sql } from 'drizzle-orm'

const connectionString = process.env.DATABASE_URL!

if (!connectionString) {
  console.error('DATABASE_URL not found in environment variables')
  process.exit(1)
}

const conn = postgres(connectionString)
const db = drizzle(conn)

async function clearDb() {
  try {
    console.log('Clearing database tables...')
    console.log('Using database:', connectionString.replace(/:[^:]*@/, ':****@'))

    // Clear tables in correct order (respect foreign keys)
    await db.execute(sql`TRUNCATE TABLE stock_transactions CASCADE`)
    await db.execute(sql`TRUNCATE TABLE products CASCADE`)
    await db.execute(sql`TRUNCATE TABLE categories CASCADE`)
    await db.execute(sql`TRUNCATE TABLE suppliers CASCADE`)

    // Reset sequences
    await db.execute(sql`ALTER SEQUENCE products_id_seq RESTART WITH 1`)
    await db.execute(sql`ALTER SEQUENCE categories_id_seq RESTART WITH 1`)
    await db.execute(sql`ALTER SEQUENCE suppliers_id_seq RESTART WITH 1`)
    await db.execute(sql`ALTER SEQUENCE stock_transactions_id_seq RESTART WITH 1`)

    console.log('✓ Database cleared successfully')
    await conn.end()
    process.exit(0)
  } catch (error) {
    console.error('Error clearing database:', error)
    await conn.end()
    process.exit(1)
  }
}

clearDb()
