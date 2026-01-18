import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Users, Mail, Phone, MapPin } from 'lucide-react'

type Supplier = {
  id: number
  name: string
  contactPerson: string | null
  email: string | null
  phone: string | null
  address: string | null
  status: string | null
}

type SupplierCardProps = {
  supplier: Supplier
  onEdit: (supplier: Supplier) => void
}

export function SupplierCard({ supplier, onEdit }: SupplierCardProps) {
  return (
    <Card className="flex flex-col h-full">
      <CardContent className="flex-1 pt-6">
        <div className="flex items-start justify-between mb-4">
          <div className="p-2 bg-purple-50 rounded-lg">
            <Users className="h-5 w-5 text-purple-600" />
          </div>
          <Badge variant={supplier.status === 'active' ? 'default' : 'secondary'}>
            {supplier.status}
          </Badge>
        </div>

        <h3 className="font-semibold text-lg mb-2 line-clamp-2">{supplier.name}</h3>

        {supplier.contactPerson && (
          <p className="text-sm text-gray-600 mb-3">Contact: {supplier.contactPerson}</p>
        )}

        <div className="space-y-2 text-sm">
          {supplier.email && (
            <div className="flex items-center gap-2 text-gray-600">
              <Mail className="h-4 w-4 flex-shrink-0" />
              <span className="truncate">{supplier.email}</span>
            </div>
          )}

          {supplier.phone && (
            <div className="flex items-center gap-2 text-gray-600">
              <Phone className="h-4 w-4 flex-shrink-0" />
              <span>{supplier.phone}</span>
            </div>
          )}

          {supplier.address && (
            <div className="flex items-start gap-2 text-gray-600">
              <MapPin className="h-4 w-4 flex-shrink-0 mt-0.5" />
              <span className="line-clamp-2">{supplier.address}</span>
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter>
        <Button variant="outline" className="w-full" onClick={() => onEdit(supplier)}>
          Edit Details
        </Button>
      </CardFooter>
    </Card>
  )
}
