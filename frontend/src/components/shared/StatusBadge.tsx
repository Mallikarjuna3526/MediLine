import { cn, getStatusColor } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

interface StatusBadgeProps {
  status: string
  className?: string
}

export default function StatusBadge({ status, className }: StatusBadgeProps) {
  const labels: Record<string, string> = {
    PENDING: 'Pending',
    CONFIRMED: 'Confirmed',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled',
    NO_SHOW: 'No Show',
    PENDING_APPROVAL: 'Pending Approval',
    APPROVED: 'Approved',
    SUSPENDED: 'Suspended',
  }

  return (
    <Badge variant="outline" className={cn('border', getStatusColor(status), className)}>
      {labels[status] || status}
    </Badge>
  )
}
