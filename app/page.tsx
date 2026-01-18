import { getDashboardStats, getCategoryDistribution, getStockMovements } from '@/db/queries/dashboard'
import { getAlertProducts } from '@/db/queries/products'
import { getRecentTransactions } from '@/db/queries/transactions'
import { MetricsCards } from '@/components/dashboard/metrics-cards'
import { LowStockPanel } from '@/components/dashboard/low-stock-panel'
import { RecentTransactions } from '@/components/dashboard/recent-transactions'
import { CategoryPieChart } from '@/components/dashboard/charts/category-pie-chart'
import { StockMovementChart } from '@/components/dashboard/charts/stock-movement-chart'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { BarChart3 } from 'lucide-react'

export default async function DashboardPage() {
  // Fetch all data in parallel
  const [stats, lowStockProducts, recentTransactions, categoryDistribution, stockMovements] =
    await Promise.all([
      getDashboardStats(),
      getAlertProducts(),
      getRecentTransactions(10),
      getCategoryDistribution(),
      getStockMovements(7), // Last 7 days for dashboard
    ])

  // Add recent transaction count to stats
  const statsWithTransactions = {
    ...stats,
    recentTransactions: recentTransactions.length,
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-2 text-gray-600">Overview of your inventory system</p>
        </div>
        <Link href="/transactions/stats">
          <Button variant="outline">
            <BarChart3 className="h-4 w-4 mr-2" />
            View All Statistics
          </Button>
        </Link>
      </div>

      <MetricsCards stats={statsWithTransactions} />

      <div className="grid gap-6 md:grid-cols-2">
        <LowStockPanel products={lowStockProducts} />
        <RecentTransactions transactions={recentTransactions} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <StockMovementChart data={stockMovements} />
        <CategoryPieChart data={categoryDistribution} />
      </div>
    </div>
  )
}
