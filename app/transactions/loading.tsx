import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent, CardHeader } from '@/components/ui/card'

export default function TransactionsLoading() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-9 w-56 mb-2" />
          <Skeleton className="h-5 w-72" />
        </div>
        <Skeleton className="h-10 w-40" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Transaction List */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-48 mb-2" />
              <Skeleton className="h-4 w-40" />
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                {/* Table Header */}
                <div className="flex items-center p-4 border-b bg-gray-50">
                  <Skeleton className="h-4 w-16 mr-4" />
                  <Skeleton className="h-4 w-32 mr-4" />
                  <Skeleton className="h-4 w-20 mr-4" />
                  <Skeleton className="h-4 w-24 mr-4" />
                  <Skeleton className="h-4 w-20 mr-4" />
                  <Skeleton className="h-4 w-24" />
                </div>

                {/* Table Rows */}
                {Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} className="flex items-center p-4 border-b">
                    <Skeleton className="h-8 w-16 mr-4" />
                    <Skeleton className="h-6 w-32 mr-4" />
                    <Skeleton className="h-6 w-20 mr-4" />
                    <Skeleton className="h-4 w-24 mr-4" />
                    <Skeleton className="h-4 w-20 mr-4" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Transaction Form */}
        <div>
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-48 mb-2" />
              <Skeleton className="h-4 w-32" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <div className="space-y-2">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i}>
                      <Skeleton className="h-4 w-24 mb-2" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  ))}
                </div>
                <Skeleton className="h-10 w-full" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
