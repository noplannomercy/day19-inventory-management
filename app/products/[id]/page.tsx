import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getProductById } from '@/db/queries/products'
import { getTransactions } from '@/db/queries/transactions'
import { getCategories } from '@/db/queries/categories'
import { ProductForm } from '@/components/products/product-form'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Package, TrendingUp, TrendingDown } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const productId = Number(id)

  if (isNaN(productId)) {
    notFound()
  }

  const [product, categories, transactions] = await Promise.all([
    getProductById(productId),
    getCategories(),
    getTransactions({ productId, limit: 10 }),
  ])

  if (!product) {
    notFound()
  }

  const getStockStatus = () => {
    if (product.quantity === 0) {
      return { label: 'Out of Stock', variant: 'destructive' as const, color: 'text-red-600' }
    }
    if (product.quantity <= product.minStockLevel) {
      return { label: 'Low Stock', variant: 'secondary' as const, color: 'text-orange-600' }
    }
    return { label: 'In Stock', variant: 'default' as const, color: 'text-green-600' }
  }

  const status = getStockStatus()

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/products">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Products
          </Button>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Product Details</CardTitle>
                <Badge variant={status.variant}>{status.label}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <ProductForm categories={categories} product={product} mode="edit" />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Current Stock
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Current Quantity</p>
                  <p className={`text-3xl font-bold ${status.color}`}>{product.quantity}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Min Stock Level</p>
                  <p className="text-xl font-semibold">{product.minStockLevel}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Unit Price</p>
                  <p className="text-xl font-semibold">${Number(product.unitPrice).toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Value</p>
                  <p className="text-xl font-semibold">
                    ${(Number(product.unitPrice) * product.quantity).toFixed(2)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              {transactions.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">No transactions yet</p>
              ) : (
                <div className="space-y-3">
                  {transactions.slice(0, 5).map((transaction) => (
                    <div
                      key={transaction.id}
                      className="flex items-start gap-3 rounded-lg border p-3"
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
                          <Badge
                            variant={transaction.type === 'IN' ? 'default' : 'destructive'}
                            className="text-xs"
                          >
                            {transaction.type === 'IN' ? '+' : '-'}
                            {transaction.quantity}
                          </Badge>
                        </div>
                        {transaction.supplierName && (
                          <p className="text-xs text-gray-500 mt-1">
                            From: {transaction.supplierName}
                          </p>
                        )}
                        <p className="text-xs text-gray-400 mt-1">
                          {formatDistanceToNow(new Date(transaction.transactionDate), {
                            addSuffix: true,
                          })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {transactions.length > 0 && (
                <Link href="/transactions" className="block mt-4">
                  <Button variant="outline" size="sm" className="w-full">
                    View All Transactions
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
