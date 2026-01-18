import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { format } from 'date-fns'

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

export function TransactionList({ transactions }: { transactions: Transaction[] }) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Type</TableHead>
            <TableHead>Product</TableHead>
            <TableHead>Quantity</TableHead>
            <TableHead>Supplier/Reason</TableHead>
            <TableHead>Reference</TableHead>
            <TableHead>Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {transactions.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-gray-500 py-8">
                No transactions found
              </TableCell>
            </TableRow>
          ) : (
            transactions.map((transaction) => (
              <TableRow key={transaction.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div
                      className={`p-1.5 rounded-lg ${
                        transaction.type === 'IN' ? 'bg-green-50' : 'bg-red-50'
                      }`}
                    >
                      {transaction.type === 'IN' ? (
                        <TrendingUp className="h-4 w-4 text-green-600" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-600" />
                      )}
                    </div>
                    <Badge
                      variant={transaction.type === 'IN' ? 'default' : 'destructive'}
                      className="text-xs"
                    >
                      {transaction.type}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell>
                  <div>
                    <p className="font-medium">{transaction.productName}</p>
                    <p className="text-xs text-gray-500">{transaction.productSku}</p>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {transaction.type === 'IN' ? '+' : '-'}
                    {transaction.quantity}
                  </Badge>
                </TableCell>
                <TableCell>
                  {transaction.type === 'IN' ? (
                    transaction.supplierName ? (
                      <p className="text-sm">{transaction.supplierName}</p>
                    ) : (
                      <p className="text-sm text-gray-400">-</p>
                    )
                  ) : (
                    <Badge variant="outline">{transaction.reason || 'N/A'}</Badge>
                  )}
                </TableCell>
                <TableCell>
                  {transaction.referenceNo ? (
                    <p className="text-sm font-mono">{transaction.referenceNo}</p>
                  ) : (
                    <p className="text-sm text-gray-400">-</p>
                  )}
                </TableCell>
                <TableCell>
                  <p className="text-sm">{format(new Date(transaction.transactionDate), 'MMM d, yyyy')}</p>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
