import { describe, it, expect } from 'vitest'
import { createCategory, updateCategory, deleteCategory } from '@/app/actions/categories'

describe('Category Actions', () => {
  describe('createCategory', () => {
    describe('Validation failures', () => {
      it('should fail when category name is missing', async () => {
        const formData = new FormData()
        formData.append('description', 'Test description')

        const result = await createCategory(null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.name).toBeDefined()
        expect(result?.errors?.name[0]).toContain('Category name is required')
      })

      it('should fail when name exceeds max length', async () => {
        const formData = new FormData()
        formData.append('name', 'A'.repeat(101))

        const result = await createCategory(null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.name).toBeDefined()
        expect(result?.errors?.name[0]).toContain('100 characters')
      })

      it('should fail when description exceeds max length', async () => {
        const formData = new FormData()
        formData.append('name', 'Test Category')
        formData.append('description', 'A'.repeat(501))

        const result = await createCategory(null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.description).toBeDefined()
        expect(result?.errors?.description[0]).toContain('500 characters')
      })
    })

    describe('Business logic', () => {
      it('should fail when category name already exists', async () => {
        const formData = new FormData()
        formData.append('name', 'Electronics')
        formData.append('description', 'Electronic items')

        const result = await createCategory(null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('already exists')
      })
    })

    describe('Success cases', () => {
      it('should create a category with valid minimal data', async () => {
        const formData = new FormData()
        formData.append('name', 'New Category')

        const result = await createCategory(null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('successfully')
        expect(result?.errors).toBeUndefined()
      })

      it('should create a category with description', async () => {
        const formData = new FormData()
        formData.append('name', 'Office Supplies')
        formData.append('description', 'Items for office use')

        const result = await createCategory(null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('successfully')
        expect(result?.errors).toBeUndefined()
      })
    })
  })

  describe('updateCategory', () => {
    describe('Validation failures', () => {
      it('should fail when category name is missing', async () => {
        const formData = new FormData()
        formData.append('description', 'Updated description')

        const result = await updateCategory(1, null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.name).toBeDefined()
      })

      it('should fail when name exceeds max length', async () => {
        const formData = new FormData()
        formData.append('name', 'A'.repeat(101))

        const result = await updateCategory(1, null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.name).toBeDefined()
      })
    })

    describe('Business logic', () => {
      it('should fail when category does not exist', async () => {
        const formData = new FormData()
        formData.append('name', 'Updated Category')

        const result = await updateCategory(999999, null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('not found')
      })

      it('should fail when updating to an existing category name', async () => {
        const formData = new FormData()
        formData.append('name', 'Electronics')

        const result = await updateCategory(2, null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('already exists')
      })
    })

    describe('Success cases', () => {
      it('should update a category with valid data', async () => {
        const formData = new FormData()
        formData.append('name', 'Updated Category Name')
        formData.append('description', 'Updated description')

        const result = await updateCategory(1, null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('successfully')
        expect(result?.errors).toBeUndefined()
      })

      it('should update category name only', async () => {
        const formData = new FormData()
        formData.append('name', 'New Name Only')

        const result = await updateCategory(1, null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('successfully')
        expect(result?.errors).toBeUndefined()
      })
    })
  })

  describe('deleteCategory', () => {
    describe('Business logic', () => {
      it('should fail when category does not exist', async () => {
        const result = await deleteCategory(999999)

        expect(result).toBeDefined()
        expect(result?.message).toContain('not found')
      })

      it('should delete category successfully', async () => {
        const result = await deleteCategory(1)

        expect(result).toBeDefined()
        expect(result?.message).toContain('successfully')
        expect(result?.errors).toBeUndefined()
      })
    })
  })
})
