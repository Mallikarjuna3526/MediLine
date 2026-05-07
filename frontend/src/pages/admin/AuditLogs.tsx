import { motion } from 'framer-motion'
import { useAuditLogs } from '@/hooks/useAdmin'
import PageHeader from '@/components/shared/PageHeader'
import EmptyState from '@/components/shared/EmptyState'
import { TableSkeleton } from '@/components/shared/LoadingState'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ClipboardList } from 'lucide-react'
import { formatDateTime } from '@/lib/utils'
import type { AuditLog } from '@/types'

export default function AuditLogs() {
  const { data, isLoading } = useAuditLogs({ limit: 50 })
  const logs: AuditLog[] = data?.data?.logs || []

  if (isLoading) return <><PageHeader title="Audit Logs" /><TableSkeleton /></>

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader title="Audit Logs" description="System activity history" />
      {logs.length === 0 ? (
        <EmptyState title="No audit logs" icon={<ClipboardList className="w-8 h-8 text-muted-foreground" />} />
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left p-3 font-medium">User</th>
                    <th className="text-left p-3 font-medium">Action</th>
                    <th className="text-left p-3 font-medium">Entity</th>
                    <th className="text-left p-3 font-medium hidden md:table-cell">Details</th>
                    <th className="text-left p-3 font-medium">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="p-3">
                        <p className="font-medium">{log.user?.firstName} {log.user?.lastName}</p>
                        <p className="text-xs text-muted-foreground">{log.user?.email}</p>
                      </td>
                      <td className="p-3"><Badge variant="outline">{log.action}</Badge></td>
                      <td className="p-3 text-muted-foreground">{log.entity}</td>
                      <td className="p-3 text-muted-foreground hidden md:table-cell text-xs max-w-[200px] truncate">{log.details || '—'}</td>
                      <td className="p-3 text-xs text-muted-foreground whitespace-nowrap">{formatDateTime(log.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </motion.div>
  )
}
