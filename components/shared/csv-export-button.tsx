'use client'

import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { generateCSV, downloadCSV } from '@/lib/csv-export'
import { toast } from 'sonner'

type CSVExportButtonProps<T extends Record<string, unknown>> = {
  data: T[]
  columns: { key: keyof T; header: string }[]
  filename: string
  disabled?: boolean
}

export function CSVExportButton<T extends Record<string, unknown>>({
  data,
  columns,
  filename,
  disabled,
}: CSVExportButtonProps<T>) {
  const handleExport = () => {
    try {
      if (data.length === 0) {
        toast.error('No data to export')
        return
      }

      const csv = generateCSV(data, columns)
      downloadCSV(csv, filename)
      toast.success(`Exported ${data.length} records to CSV`)
    } catch (error) {
      toast.error('Failed to export CSV')
      console.error('CSV export error:', error)
    }
  }

  return (
    <Button variant="outline" onClick={handleExport} disabled={disabled || data.length === 0}>
      <Download className="mr-2 h-4 w-4" />
      Export CSV
    </Button>
  )
}
