import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { FolderOpen } from 'lucide-react'

type Category = {
  id: number
  name: string
  description: string | null
}

type CategoryListProps = {
  categories: Category[]
  onEdit: (category: Category) => void
}

export function CategoryList({ categories, onEdit }: CategoryListProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {categories.map((category) => (
        <Card key={category.id} className="hover:shadow-md transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between mb-3">
              <div className="p-2 bg-orange-50 rounded-lg">
                <FolderOpen className="h-5 w-5 text-orange-600" />
              </div>
            </div>

            <h3 className="font-semibold text-lg mb-2">{category.name}</h3>

            {category.description && (
              <p className="text-sm text-gray-600 mb-4 line-clamp-2">{category.description}</p>
            )}

            <Button variant="outline" className="w-full" onClick={() => onEdit(category)}>
              Edit Category
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
