'use client'

import { CSVExportButton } from '@/components/shared/csv-export-button'

type Product = {
  id: number
  sku: string
  name: string
  categoryName: string | null
  quantity: number
  unitPrice: string
  minStockLevel: number
  unitOfMeasure: string | null
}

export function ProductsCSVExport({ products }: { products: Product[] }) {
  const columns = [
    { key: 'sku' as const, header: 'SKU' },
    { key: 'name' as const, header: 'Product Name' },
    { key: 'categoryName' as const, header: 'Category' },
    { key: 'quantity' as const, header: 'Quantity' },
    { key: 'unitPrice' as const, header: 'Unit Price' },
    { key: 'minStockLevel' as const, header: 'Min Stock Level' },
    { key: 'unitOfMeasure' as const, header: 'Unit of Measure' },
  ]

  return <CSVExportButton data={products} columns={columns} filename="products" />
}
