import { describe, it, expect } from 'vitest'
import { createSupplier, updateSupplier, deleteSupplier } from '@/app/actions/suppliers'

describe('Supplier Actions', () => {
  describe('createSupplier', () => {
    describe('Validation failures', () => {
      it('should fail when supplier name is missing', async () => {
        const formData = new FormData()
        formData.append('email', 'supplier@example.com')
        formData.append('phone', '123-456-7890')

        const result = await createSupplier(null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.name).toBeDefined()
        expect(result?.errors?.name[0]).toContain('Supplier name is required')
      })

      it('should fail when email is invalid', async () => {
        const formData = new FormData()
        formData.append('name', 'Test Supplier')
        formData.append('email', 'invalid-email')

        const result = await createSupplier(null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.email).toBeDefined()
        expect(result?.errors?.email[0]).toContain('Invalid email')
      })

      it('should fail when name exceeds max length', async () => {
        const formData = new FormData()
        formData.append('name', 'A'.repeat(201))
        formData.append('status', 'active')

        const result = await createSupplier(null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.name).toBeDefined()
        expect(result?.errors?.name[0]).toContain('200 characters')
      })

      it('should fail when phone exceeds max length', async () => {
        const formData = new FormData()
        formData.append('name', 'Test Supplier')
        formData.append('phone', '1'.repeat(21))

        const result = await createSupplier(null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.phone).toBeDefined()
      })
    })

    describe('Success cases', () => {
      it('should create a supplier with valid minimal data', async () => {
        const formData = new FormData()
        formData.append('name', 'New Supplier')

        const result = await createSupplier(null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('successfully')
        expect(result?.errors).toBeUndefined()
      })

      it('should create a supplier with all fields', async () => {
        const formData = new FormData()
        formData.append('name', 'Complete Supplier')
        formData.append('contactPerson', 'John Doe')
        formData.append('email', 'john@supplier.com')
        formData.append('phone', '555-1234')
        formData.append('address', '123 Main St, City, State 12345')
        formData.append('status', 'active')

        const result = await createSupplier(null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('successfully')
        expect(result?.errors).toBeUndefined()
      })

      it('should create an inactive supplier', async () => {
        const formData = new FormData()
        formData.append('name', 'Inactive Supplier')
        formData.append('status', 'inactive')

        const result = await createSupplier(null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('successfully')
        expect(result?.errors).toBeUndefined()
      })
    })
  })

  describe('updateSupplier', () => {
    describe('Validation failures', () => {
      it('should fail when supplier name is missing', async () => {
        const formData = new FormData()
        formData.append('email', 'updated@example.com')
        formData.append('status', 'active')

        const result = await updateSupplier(1, null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.name).toBeDefined()
      })

      it('should fail when email is invalid', async () => {
        const formData = new FormData()
        formData.append('name', 'Updated Supplier')
        formData.append('email', 'not-an-email')
        formData.append('status', 'active')

        const result = await updateSupplier(1, null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.email).toBeDefined()
      })

      it('should fail when status is missing', async () => {
        const formData = new FormData()
        formData.append('name', 'Updated Supplier')

        const result = await updateSupplier(1, null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.status).toBeDefined()
      })
    })

    describe('Business logic', () => {
      it('should fail when supplier does not exist', async () => {
        const formData = new FormData()
        formData.append('name', 'Updated Supplier')
        formData.append('status', 'active')

        const result = await updateSupplier(999999, null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('not found')
      })
    })

    describe('Success cases', () => {
      it('should update a supplier with valid data', async () => {
        const formData = new FormData()
        formData.append('name', 'Updated Supplier Name')
        formData.append('contactPerson', 'Jane Smith')
        formData.append('email', 'jane@supplier.com')
        formData.append('phone', '555-9876')
        formData.append('status', 'active')

        const result = await updateSupplier(1, null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('successfully')
        expect(result?.errors).toBeUndefined()
      })

      it('should update supplier status to inactive', async () => {
        const formData = new FormData()
        formData.append('name', 'Supplier Name')
        formData.append('status', 'inactive')

        const result = await updateSupplier(1, null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('successfully')
        expect(result?.errors).toBeUndefined()
      })
    })
  })

  describe('deleteSupplier', () => {
    describe('Business logic', () => {
      it('should fail when supplier does not exist', async () => {
        const result = await deleteSupplier(999999)

        expect(result).toBeDefined()
        expect(result?.message).toContain('not found')
      })

      it('should delete supplier successfully', async () => {
        const result = await deleteSupplier(1)

        expect(result).toBeDefined()
        expect(result?.message).toContain('successfully')
        expect(result?.errors).toBeUndefined()
      })
    })
  })
})
