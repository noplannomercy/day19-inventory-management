import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
  test: {
    environment: 'happy-dom',
    setupFiles: ['./vitest.setup.ts'],
    globalSetup: ['./vitest.global-setup.ts'],
    globals: true,
    fileParallelism: false, // Run test files sequentially to avoid database conflicts
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './'),
    },
  },
})
