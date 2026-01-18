import { getCategories } from '@/db/queries/categories'
import { CategoriesClient } from '@/components/categories/categories-client'

export default async function CategoriesPage() {
  const categories = await getCategories()

  return <CategoriesClient categories={categories} />
}
