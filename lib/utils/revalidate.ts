import { revalidatePath as nextRevalidatePath } from 'next/cache'

/**
 * Safe wrapper for revalidatePath that handles test environment
 * In test environment, Next.js runtime context doesn't exist, so we skip revalidation
 */
export function safeRevalidatePath(path: string) {
  // Skip revalidation in test environment
  if (process.env.NODE_ENV === 'test' || process.env.VITEST) {
    return
  }

  try {
    nextRevalidatePath(path)
  } catch (error) {
    // Silently fail in environments where revalidatePath is not available
    console.warn(`Failed to revalidate path ${path}:`, error)
  }
}
