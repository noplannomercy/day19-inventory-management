'use client'

import { CSVExportButton } from '@/components/shared/csv-export-button'

type Transaction = {
  id: number
  productId: number
  productName: string
  productSku: string
  type: string
  quantity: number
  supplierId: number | null
  supplierName: string | null
  reason: string | null
  unitCost: string | null
  referenceNo: string | null
  notes: string | null
  transactionDate: Date
  createdAt: Date | null
}

export function TransactionsCSVExport({ transactions }: { transactions: Transaction[] }) {
  const columns = [
    { key: 'transactionDate' as const, header: 'Transaction Date' },
    { key: 'type' as const, header: 'Type' },
    { key: 'productName' as const, header: 'Product Name' },
    { key: 'productSku' as const, header: 'SKU' },
    { key: 'quantity' as const, header: 'Quantity' },
    { key: 'supplierName' as const, header: 'Supplier' },
    { key: 'reason' as const, header: 'Reason' },
    { key: 'unitCost' as const, header: 'Unit Cost' },
    { key: 'referenceNo' as const, header: 'Reference No' },
    { key: 'notes' as const, header: 'Notes' },
  ]

  return <CSVExportButton data={transactions} columns={columns} filename="transactions" />
}
