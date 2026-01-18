import Link from 'next/link'
import { getTransactions } from '@/db/queries/transactions'
import { getProducts } from '@/db/queries/products'
import { getSuppliers } from '@/db/queries/suppliers'
import { TransactionList } from '@/components/transactions/transaction-list'
import { StockInForm } from '@/components/transactions/stock-in-form'
import { StockOutForm } from '@/components/transactions/stock-out-form'
import { TransactionsCSVExport } from '@/components/transactions/transactions-csv-export'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { ArrowLeftRight, BarChart3 } from 'lucide-react'

export default async function TransactionsPage() {
  const [transactions, products, suppliers] = await Promise.all([
    getTransactions({ limit: 50 }),
    getProducts({ limit: 1000 }),
    getSuppliers(),
  ])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Stock Transactions</h1>
          <p className="mt-2 text-gray-600">Record and view stock movements</p>
        </div>
        <div className="flex gap-2">
          <TransactionsCSVExport transactions={transactions} />
          <Link href="/transactions/stats">
            <Button variant="outline">
              <BarChart3 className="h-4 w-4 mr-2" />
              View Statistics
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ArrowLeftRight className="h-5 w-5" />
                Transaction History
              </CardTitle>
              <CardDescription>Recent stock movements</CardDescription>
            </CardHeader>
            <CardContent>
              <TransactionList transactions={transactions} />
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Record Transaction</CardTitle>
              <CardDescription>Add stock in or out</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="in">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="in">Stock In</TabsTrigger>
                  <TabsTrigger value="out">Stock Out</TabsTrigger>
                </TabsList>
                <TabsContent value="in" className="mt-6">
                  <StockInForm products={products} suppliers={suppliers} />
                </TabsContent>
                <TabsContent value="out" className="mt-6">
                  <StockOutForm products={products} />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
