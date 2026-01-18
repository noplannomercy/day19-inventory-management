import Link from 'next/link'
import { getCategories } from '@/db/queries/categories'
import { ProductForm } from '@/components/products/product-form'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'

export default async function NewProductPage() {
  const categories = await getCategories()

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/products">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Products
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add New Product</CardTitle>
          <CardDescription>Create a new product in your inventory</CardDescription>
        </CardHeader>
        <CardContent>
          <ProductForm categories={categories} mode="create" />
        </CardContent>
      </Card>
    </div>
  )
}
