import { getSuppliers } from '@/db/queries/suppliers'
import { SuppliersClient } from '@/components/suppliers/suppliers-client'

export default async function SuppliersPage() {
  const suppliers = await getSuppliers()

  return <SuppliersClient suppliers={suppliers} />
}
