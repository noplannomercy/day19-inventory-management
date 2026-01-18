import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeftRight, TrendingUp, TrendingDown } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

type Transaction = {
  id: number
  type: string
  quantity: number
  productName: string
  supplierName: string | null
  reason: string | null
  transactionDate: Date
}

export function RecentTransactions({ transactions }: { transactions: Transaction[] }) {
  if (transactions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowLeftRight className="h-5 w-5 text-purple-600" />
            Recent Activity
          </CardTitle>
          <CardDescription>Latest stock transactions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <ArrowLeftRight className="h-12 w-12 text-gray-400 mb-4" />
            <p className="text-sm text-gray-500">No transactions yet</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <ArrowLeftRight className="h-5 w-5 text-purple-600" />
            Recent Activity
          </CardTitle>
          <CardDescription>Latest stock transactions</CardDescription>
        </div>
        <Link href="/transactions">
          <Button variant="outline" size="sm">
            View All
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="flex items-start gap-3 rounded-lg border p-3 hover:bg-gray-50"
            >
              <div
                className={`p-2 rounded-lg ${
                  transaction.type === 'IN' ? 'bg-green-50' : 'bg-red-50'
                }`}
              >
                {transaction.type === 'IN' ? (
                  <TrendingUp className="h-4 w-4 text-green-600" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-600" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-sm truncate">{transaction.productName}</p>
                  <Badge
                    variant={transaction.type === 'IN' ? 'default' : 'destructive'}
                    className="text-xs"
                  >
                    {transaction.type === 'IN' ? '+' : '-'}
                    {transaction.quantity}
                  </Badge>
                </div>
                {transaction.supplierName && (
                  <p className="text-xs text-gray-500 mt-1">From: {transaction.supplierName}</p>
                )}
                {transaction.reason && (
                  <p className="text-xs text-gray-500 mt-1 truncate">{transaction.reason}</p>
                )}
                <p className="text-xs text-gray-400 mt-1">
                  {formatDistanceToNow(new Date(transaction.transactionDate), { addSuffix: true })}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
