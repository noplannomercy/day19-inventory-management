import Link from 'next/link'
import { getStockMovements, getCategoryDistribution, getTopProducts } from '@/db/queries/dashboard'
import { StockMovementChart } from '@/components/dashboard/charts/stock-movement-chart'
import { CategoryPieChart } from '@/components/dashboard/charts/category-pie-chart'
import { TopProductsChart } from '@/components/dashboard/charts/top-products-chart'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'

export default async function TransactionStatsPage() {
  // Fetch chart data in parallel
  const [stockMovements, categoryDistribution, topProducts] = await Promise.all([
    getStockMovements(30), // Last 30 days
    getCategoryDistribution(),
    getTopProducts(30, 10), // Last 30 days, top 10
  ])

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/transactions">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Transactions
          </Button>
        </Link>
      </div>

      <div>
        <h1 className="text-3xl font-bold text-gray-900">Transaction Statistics</h1>
        <p className="mt-2 text-gray-600">Visual analytics and trends</p>
      </div>

      <div className="space-y-6">
        {/* Stock Movement Trend */}
        <StockMovementChart data={stockMovements} />

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Category Distribution */}
          <CategoryPieChart data={categoryDistribution} />

          {/* Top Products */}
          <TopProductsChart data={topProducts} />
        </div>
      </div>
    </div>
  )
}
