import { describe, it, expect, beforeEach, vi } from 'vitest'
import { createProduct, updateProduct, deleteProduct } from '@/app/actions/products'

describe('Product Actions', () => {
  describe('createProduct', () => {
    describe('Validation failures', () => {
      it('should fail when SKU is missing', async () => {
        const formData = new FormData()
        formData.append('name', 'Test Product')
        formData.append('quantity', '10')
        formData.append('unitPrice', '99.99')
        formData.append('minStockLevel', '5')

        const result = await createProduct(null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.sku).toBeDefined()
        expect(result?.errors?.sku[0]).toContain('SKU is required')
      })

      it('should fail when product name is missing', async () => {
        const formData = new FormData()
        formData.append('sku', 'TEST-001')
        formData.append('quantity', '10')
        formData.append('unitPrice', '99.99')
        formData.append('minStockLevel', '5')

        const result = await createProduct(null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.name).toBeDefined()
        expect(result?.errors?.name[0]).toContain('Product name is required')
      })

      it('should fail when quantity is negative', async () => {
        const formData = new FormData()
        formData.append('sku', 'TEST-001')
        formData.append('name', 'Test Product')
        formData.append('quantity', '-5')
        formData.append('unitPrice', '99.99')
        formData.append('minStockLevel', '5')

        const result = await createProduct(null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.quantity).toBeDefined()
        expect(result?.errors?.quantity[0]).toContain('cannot be negative')
      })

      it('should fail when unit price is not positive', async () => {
        const formData = new FormData()
        formData.append('sku', 'TEST-001')
        formData.append('name', 'Test Product')
        formData.append('quantity', '10')
        formData.append('unitPrice', '0')
        formData.append('minStockLevel', '5')

        const result = await createProduct(null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.unitPrice).toBeDefined()
        expect(result?.errors?.unitPrice[0]).toContain('must be positive')
      })

      it('should fail when minStockLevel is negative', async () => {
        const formData = new FormData()
        formData.append('sku', 'TEST-001')
        formData.append('name', 'Test Product')
        formData.append('quantity', '10')
        formData.append('unitPrice', '99.99')
        formData.append('minStockLevel', '-2')

        const result = await createProduct(null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.minStockLevel).toBeDefined()
        expect(result?.errors?.minStockLevel[0]).toContain('cannot be negative')
      })
    })

    describe('Business logic', () => {
      it('should fail when SKU already exists', async () => {
        const formData = new FormData()
        formData.append('sku', 'EXISTING-SKU')
        formData.append('name', 'Test Product')
        formData.append('quantity', '10')
        formData.append('unitPrice', '99.99')
        formData.append('minStockLevel', '5')

        const result = await createProduct(null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('SKU already exists')
      })
    })

    describe('Success cases', () => {
      it('should create a product with valid data', async () => {
        const formData = new FormData()
        formData.append('sku', 'NEW-001')
        formData.append('name', 'New Test Product')
        formData.append('quantity', '20')
        formData.append('unitPrice', '149.99')
        formData.append('minStockLevel', '10')
        formData.append('description', 'A test product')

        const result = await createProduct(null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('successfully')
        expect(result?.errors).toBeUndefined()
      })

      it('should create a product with optional category', async () => {
        const formData = new FormData()
        formData.append('sku', 'NEW-002')
        formData.append('name', 'Categorized Product')
        formData.append('categoryId', '1')
        formData.append('quantity', '15')
        formData.append('unitPrice', '79.99')
        formData.append('minStockLevel', '5')

        const result = await createProduct(null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('successfully')
        expect(result?.errors).toBeUndefined()
      })
    })
  })

  describe('updateProduct', () => {
    describe('Validation failures', () => {
      it('should fail when product name is missing', async () => {
        const formData = new FormData()
        formData.append('unitPrice', '99.99')
        formData.append('minStockLevel', '5')

        const result = await updateProduct(1, null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.name).toBeDefined()
      })

      it('should fail when unit price is not positive', async () => {
        const formData = new FormData()
        formData.append('name', 'Updated Product')
        formData.append('unitPrice', '-10')
        formData.append('minStockLevel', '5')

        const result = await updateProduct(1, null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.unitPrice).toBeDefined()
      })
    })

    describe('Business logic', () => {
      it('should fail when product does not exist', async () => {
        const formData = new FormData()
        formData.append('name', 'Updated Product')
        formData.append('unitPrice', '99.99')
        formData.append('minStockLevel', '5')

        const result = await updateProduct(999999, null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('not found')
      })
    })

    describe('Success cases', () => {
      it('should update a product with valid data', async () => {
        const formData = new FormData()
        formData.append('name', 'Updated Product Name')
        formData.append('unitPrice', '129.99')
        formData.append('minStockLevel', '8')
        formData.append('description', 'Updated description')

        const result = await updateProduct(1, null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('successfully')
        expect(result?.errors).toBeUndefined()
      })
    })
  })

  describe('deleteProduct', () => {
    describe('Business logic', () => {
      it('should fail when product does not exist', async () => {
        const result = await deleteProduct(999999)

        expect(result).toBeDefined()
        expect(result?.message).toContain('not found')
      })

      it('should soft delete product with transaction history', async () => {
        const result = await deleteProduct(1)

        expect(result).toBeDefined()
        expect(result?.message).toContain('successfully')
        expect(result?.errors).toBeUndefined()
      })

      it('should hard delete product without transaction history', async () => {
        const result = await deleteProduct(2)

        expect(result).toBeDefined()
        expect(result?.message).toContain('successfully')
        expect(result?.errors).toBeUndefined()
      })
    })
  })
})
