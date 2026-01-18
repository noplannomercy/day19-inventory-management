'use client'

import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'

type SortableHeaderProps = {
  column: string
  label: string
}

export function SortableHeader({ column, label }: SortableHeaderProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const currentSort = searchParams.get('sortBy')
  const currentOrder = searchParams.get('sortOrder') || 'asc'

  const handleSort = () => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('sortBy', column)

    // Toggle order if clicking same column, otherwise default to asc
    if (currentSort === column) {
      params.set('sortOrder', currentOrder === 'asc' ? 'desc' : 'asc')
    } else {
      params.set('sortOrder', 'asc')
    }

    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }

  const isActive = currentSort === column
  const isAscending = currentOrder === 'asc'

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleSort}
      className="h-8 px-2 lg:px-3 hover:bg-transparent"
    >
      <span className="font-semibold">{label}</span>
      {isActive ? (
        isAscending ? (
          <ArrowUp className="ml-2 h-4 w-4" />
        ) : (
          <ArrowDown className="ml-2 h-4 w-4" />
        )
      ) : (
        <ArrowUpDown className="ml-2 h-4 w-4 text-muted-foreground" />
      )}
    </Button>
  )
}
