import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { AlertTriangle, Package } from 'lucide-react'

type Product = {
  id: number
  sku: string
  name: string
  quantity: number
  minStockLevel: number
  categoryName: string | null
}

export function LowStockPanel({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-600" />
            Low Stock Alerts
          </CardTitle>
          <CardDescription>Products that need restocking</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Package className="h-12 w-12 text-gray-400 mb-4" />
            <p className="text-sm text-gray-500">All products are adequately stocked</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-orange-600" />
          Low Stock Alerts
        </CardTitle>
        <CardDescription>
          {products.length} {products.length === 1 ? 'product needs' : 'products need'} restocking
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {products.map((product) => (
            <div
              key={product.id}
              className="flex items-center justify-between rounded-lg border p-3 hover:bg-gray-50"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-sm truncate">{product.name}</p>
                  {product.categoryName && (
                    <Badge variant="outline" className="text-xs">
                      {product.categoryName}
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">SKU: {product.sku}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-orange-600 font-medium">
                    Current: {product.quantity}
                  </span>
                  <span className="text-xs text-gray-400">•</span>
                  <span className="text-xs text-gray-500">
                    Min: {product.minStockLevel}
                  </span>
                </div>
              </div>
              <Link href={`/products/${product.id}`}>
                <Button variant="outline" size="sm">
                  View
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
