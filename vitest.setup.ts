import '@testing-library/jest-dom'
import * as dotenv from 'dotenv'
import * as path from 'path'

// Load .env.local for tests
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })
