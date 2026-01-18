import Link from 'next/link'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Package } from 'lucide-react'

type Product = {
  id: number
  sku: string
  name: string
  description: string | null
  categoryName: string | null
  quantity: number
  unitPrice: string
  minStockLevel: number
}

export function ProductCard({ product }: { product: Product }) {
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
    <Card className="flex flex-col h-full hover:shadow-md transition-shadow">
      <CardContent className="flex-1 pt-6">
        <div className="flex items-start justify-between mb-4">
          <div className="p-2 bg-blue-50 rounded-lg">
            <Package className="h-5 w-5 text-blue-600" />
          </div>
          <Badge variant={status.variant}>{status.label}</Badge>
        </div>

        <h3 className="font-semibold text-lg mb-1 line-clamp-2">{product.name}</h3>
        <p className="text-sm text-gray-500 mb-3">SKU: {product.sku}</p>

        {product.description && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>
        )}

        {product.categoryName && (
          <Badge variant="outline" className="mb-3">
            {product.categoryName}
          </Badge>
        )}

        <div className="flex items-center justify-between mt-4 pt-4 border-t">
          <div>
            <p className="text-xs text-gray-500">Price</p>
            <p className="text-lg font-bold text-gray-900">
              ${Number(product.unitPrice).toFixed(2)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">Stock</p>
            <p className={`text-lg font-bold ${status.color}`}>{product.quantity}</p>
          </div>
        </div>
      </CardContent>

      <CardFooter>
        <Link href={`/products/${product.id}`} className="w-full">
          <Button variant="outline" className="w-full">
            View Details
          </Button>
        </Link>
      </CardFooter>
    </Card>
  )
}
