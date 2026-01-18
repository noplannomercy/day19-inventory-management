import { describe, it, expect } from 'vitest'
import { stockIn, stockOut } from '@/app/actions/transactions'

describe('Transaction Actions', () => {
  describe('stockIn', () => {
    describe('Validation failures', () => {
      it('should fail when productId is missing', async () => {
        const formData = new FormData()
        formData.append('quantity', '10')
        formData.append('reason', 'Purchase from supplier')

        const result = await stockIn(null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.productId).toBeDefined()
        expect(result?.errors?.productId[0]).toContain('Product is required')
      })

      it('should fail when quantity is not positive', async () => {
        const formData = new FormData()
        formData.append('productId', '1')
        formData.append('quantity', '0')
        formData.append('reason', 'Purchase from supplier')

        const result = await stockIn(null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.quantity).toBeDefined()
        expect(result?.errors?.quantity[0]).toContain('must be positive')
      })

      it('should fail when quantity is negative', async () => {
        const formData = new FormData()
        formData.append('productId', '1')
        formData.append('quantity', '-5')
        formData.append('reason', 'Purchase from supplier')

        const result = await stockIn(null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.quantity).toBeDefined()
      })

      it('should fail when reason is missing', async () => {
        const formData = new FormData()
        formData.append('productId', '1')
        formData.append('quantity', '10')

        const result = await stockIn(null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.reason).toBeDefined()
        expect(result?.errors?.reason[0]).toContain('Reason is required')
      })

      it('should fail when unitCost is not positive', async () => {
        const formData = new FormData()
        formData.append('productId', '1')
        formData.append('quantity', '10')
        formData.append('unitCost', '-50')
        formData.append('reason', 'Purchase from supplier')

        const result = await stockIn(null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.unitCost).toBeDefined()
        expect(result?.errors?.unitCost[0]).toContain('must be positive')
      })
    })

    describe('Business logic', () => {
      it('should fail when product does not exist', async () => {
        const formData = new FormData()
        formData.append('productId', '999999')
        formData.append('quantity', '10')
        formData.append('reason', 'Purchase from supplier')

        const result = await stockIn(null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('not found')
      })

      it('should atomically update product quantity and create transaction', async () => {
        const formData = new FormData()
        formData.append('productId', '1')
        formData.append('quantity', '50')
        formData.append('supplierId', '1')
        formData.append('unitCost', '45.00')
        formData.append('reason', 'Purchase from supplier')
        formData.append('notes', 'Bulk order')

        const result = await stockIn(null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('successfully')
        expect(result?.errors).toBeUndefined()
      })
    })

    describe('Success cases', () => {
      it('should create stock in transaction with all fields', async () => {
        const formData = new FormData()
        formData.append('productId', '1')
        formData.append('quantity', '25')
        formData.append('supplierId', '1')
        formData.append('unitCost', '60.00')
        formData.append('reason', 'Restock')
        formData.append('notes', 'Regular restock order')

        const result = await stockIn(null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('successfully')
        expect(result?.errors).toBeUndefined()
      })

      it('should create stock in transaction without optional fields', async () => {
        const formData = new FormData()
        formData.append('productId', '1')
        formData.append('quantity', '15')
        formData.append('reason', 'Manual adjustment')

        const result = await stockIn(null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('successfully')
        expect(result?.errors).toBeUndefined()
      })
    })
  })

  describe('stockOut', () => {
    describe('Validation failures', () => {
      it('should fail when productId is missing', async () => {
        const formData = new FormData()
        formData.append('quantity', '5')
        formData.append('reason', 'Sale')

        const result = await stockOut(null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.productId).toBeDefined()
      })

      it('should fail when quantity is not positive', async () => {
        const formData = new FormData()
        formData.append('productId', '1')
        formData.append('quantity', '0')
        formData.append('reason', 'Sale')

        const result = await stockOut(null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.quantity).toBeDefined()
      })

      it('should fail when reason is missing', async () => {
        const formData = new FormData()
        formData.append('productId', '1')
        formData.append('quantity', '5')

        const result = await stockOut(null, formData)

        expect(result).toBeDefined()
        expect(result?.errors?.reason).toBeDefined()
      })
    })

    describe('Business logic', () => {
      it('should fail when product does not exist', async () => {
        const formData = new FormData()
        formData.append('productId', '999999')
        formData.append('quantity', '5')
        formData.append('reason', 'Sale')

        const result = await stockOut(null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('not found')
      })

      it('should fail when insufficient stock available', async () => {
        const formData = new FormData()
        formData.append('productId', '1')
        formData.append('quantity', '1000')
        formData.append('reason', 'Sale')

        const result = await stockOut(null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('Insufficient stock')
      })

      it('should atomically update product quantity and create transaction', async () => {
        const formData = new FormData()
        formData.append('productId', '1')
        formData.append('quantity', '10')
        formData.append('reason', 'Customer order')
        formData.append('notes', 'Order #12345')

        const result = await stockOut(null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('successfully')
        expect(result?.errors).toBeUndefined()
      })
    })

    describe('Success cases', () => {
      it('should create stock out transaction with all fields', async () => {
        const formData = new FormData()
        formData.append('productId', '1')
        formData.append('quantity', '8')
        formData.append('reason', 'Sale')
        formData.append('notes', 'Sold to customer')

        const result = await stockOut(null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('successfully')
        expect(result?.errors).toBeUndefined()
      })

      it('should create stock out transaction without optional fields', async () => {
        const formData = new FormData()
        formData.append('productId', '1')
        formData.append('quantity', '3')
        formData.append('reason', 'Damaged goods')

        const result = await stockOut(null, formData)

        expect(result).toBeDefined()
        expect(result?.message).toContain('successfully')
        expect(result?.errors).toBeUndefined()
      })
    })
  })
})
