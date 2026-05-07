import { motion } from 'framer-motion'
import { useNotifications, useMarkAllNotificationsRead } from '@/hooks/useAdmin'
import PageHeader from '@/components/shared/PageHeader'
import EmptyState from '@/components/shared/EmptyState'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Bell, Check, Calendar, Shield, Info } from 'lucide-react'
import { formatDateTime, cn } from '@/lib/utils'
import type { Notification } from '@/types'

const typeIcons: Record<string, any> = { APPOINTMENT: Calendar, APPROVAL: Shield, REMINDER: Bell, SYSTEM: Info }

export default function Notifications() {
  const { data, isLoading } = useNotifications()
  const markAllRead = useMarkAllNotificationsRead()
  const notifications: Notification[] = data?.notifications || []
  const unread = data?.unreadCount || 0

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader
        title="Notifications"
        description={`${unread} unread notification${unread !== 1 ? 's' : ''}`}
        action={unread > 0 ? <Button variant="outline" onClick={() => markAllRead.mutate()}><Check className="w-4 h-4 mr-2" />Mark All Read</Button> : undefined}
      />
      {notifications.length === 0 ? (
        <EmptyState title="No notifications" description="You're all caught up!" icon={<Bell className="w-8 h-8 text-muted-foreground" />} />
      ) : (
        <div className="space-y-2">
          {notifications.map((n, i) => {
            const Icon = typeIcons[n.type] || Bell
            return (
              <motion.div key={n.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}>
                <Card className={cn(!n.isRead && 'border-l-4 border-l-primary')}>
                  <CardContent className="p-4 flex items-start gap-3">
                    <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center shrink-0', n.isRead ? 'bg-muted' : 'bg-primary/10')}>
                      <Icon className={cn('w-4 h-4', n.isRead ? 'text-muted-foreground' : 'text-primary')} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className={cn('text-sm', !n.isRead && 'font-semibold')}>{n.title}</p>
                        {!n.isRead && <div className="w-2 h-2 rounded-full bg-primary" />}
                      </div>
                      <p className="text-sm text-muted-foreground">{n.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">{formatDateTime(n.createdAt)}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </div>
      )}
    </motion.div>
  )
}
