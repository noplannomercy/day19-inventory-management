import { execSync } from 'child_process'
import * as dotenv from 'dotenv'
import * as path from 'path'

export default async function setup() {
  // Load environment variables
  dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })

  console.log('Setting up test database...')

  // Clear and seed database before all tests
  execSync('npx tsx scripts/clear-db.ts && npx tsx scripts/seed-test-data.ts', {
    stdio: 'inherit',
    cwd: process.cwd(),
  })

  console.log('Test database ready')
}
