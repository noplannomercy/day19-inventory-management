/**
 * CSV Export Utilities
 * Generate and download CSV files from data
 */

export function generateCSV<T extends Record<string, unknown>>(
  data: T[],
  columns: { key: keyof T; header: string }[]
): string {
  // Generate CSV header row
  const headers = columns.map((c) => c.header).join(',')

  // Generate CSV data rows
  const rows = data.map((row) =>
    columns
      .map((c) => {
        const value = row[c.key]
        // Convert value to string
        const str = String(value ?? '')
        // Escape quotes and wrap in quotes if contains comma or quotes
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
          return `"${str.replace(/"/g, '""')}"`
        }
        return str
      })
      .join(',')
  )

  // Combine header and rows
  return [headers, ...rows].join('\n')
}

export function downloadCSV(csv: string, filename: string) {
  // Create blob with CSV content
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })

  // Create download link
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)

  // Set link attributes
  link.href = url
  link.download = `${filename}-${new Date().toISOString().split('T')[0]}.csv`

  // Trigger download
  document.body.appendChild(link)
  link.click()

  // Cleanup
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
