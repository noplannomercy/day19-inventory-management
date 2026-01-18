import Link from 'next/link'
import { getProducts, getProductCount } from '@/db/queries/products'
import { getCategories } from '@/db/queries/categories'
import { ProductCard } from '@/components/products/product-card'
import { ProductFilters } from '@/components/products/product-filters'
import { ProductsCSVExport } from '@/components/products/products-csv-export'
import { SearchInput } from '@/components/shared/search-input'
import { Pagination } from '@/components/shared/pagination'
import { EmptyState } from '@/components/shared/empty-state'
import { Button } from '@/components/ui/button'
import { Plus, Package } from 'lucide-react'
import type { StockStatus } from '@/types'

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string
    category?: string
    status?: string
    page?: string
  }>
}) {
  const params = await searchParams
  const page = params.page ? Number(params.page) : 1
  const limit = 12

  const filters = {
    search: params.search,
    categoryId: params.category ? Number(params.category) : undefined,
    status: params.status as StockStatus | undefined,
  }

  const [products, totalCount, categories] = await Promise.all([
    getProducts({
      ...filters,
      page,
      limit,
    }),
    getProductCount(filters),
    getCategories(),
  ])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Products</h1>
          <p className="mt-2 text-gray-600">Manage your product inventory</p>
        </div>
        <div className="flex gap-2">
          <ProductsCSVExport products={products} />
          <Link href="/products/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Product
            </Button>
          </Link>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <SearchInput placeholder="Search products by name or SKU..." />
        </div>
        <ProductFilters categories={categories} />
      </div>

      {products.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No products found"
          description={
            params.search || params.category || params.status
              ? 'Try adjusting your search or filters'
              : 'Get started by adding your first product'
          }
          action={
            !params.search && !params.category && !params.status ? (
              <Link href="/products/new">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Product
                </Button>
              </Link>
            ) : null
          }
        />
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <Pagination currentPage={page} totalItems={totalCount} itemsPerPage={limit} />
        </>
      )}
    </div>
  )
}
